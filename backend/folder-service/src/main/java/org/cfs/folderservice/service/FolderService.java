package org.cfs.folderservice.service;


import lombok.RequiredArgsConstructor;
import org.cfs.folderservice.client.FileClient;
import org.cfs.folderservice.dto.FolderRequest;
import org.cfs.folderservice.dto.FolderResponse;
import org.cfs.folderservice.dto.FolderTreeResponse;
import org.cfs.folderservice.dto.RenameFolderRequest;
import org.cfs.folderservice.model.FolderEntity;
import org.cfs.folderservice.repository.FolderRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FolderService {

    private final FolderRepository folderRepository;
    private final FileClient fileClient;
    public FolderResponse createFolder(FolderRequest request, Long userId) {

        FolderEntity folder = new FolderEntity();

        folder.setName(request.getName());
        folder.setUserId(userId);
        folder.setCreatedAt(System.currentTimeMillis());
        folder.setUpdatedAt(System.currentTimeMillis());

        String parentId = request.getParentFolderId();

        if (parentId != null) {

            FolderEntity parent = folderRepository.findById(parentId)
                    .orElseThrow(() -> new RuntimeException("Parent folder not found"));

            //  security check
            if (!parent.getUserId().equals(userId)) {
                throw new RuntimeException("Unauthorized parent folder access");
            }

            folder.setParentFolderId(parentId);
        } else {
            folder.setParentFolderId(null); // root folder
        }

        FolderEntity saved = folderRepository.save(folder);

        return mapToFolderResponse(saved);
    }
    public FolderResponse getFolderById(String folderId , Long userId){
            FolderEntity folder =folderRepository.findById(folderId).orElseThrow(
                    ()-> new RuntimeException("folder id invalid")
            );
            if (!folder.getUserId().equals(userId)) {
                throw new RuntimeException("Unauthorized");
            }
            return mapToFolderResponse(folder);
    }

    public List<FolderResponse> getUserFolders(Long userId){
        return folderRepository.findByUserId(userId).stream()
                .map(this::mapToFolderResponse)
                .toList();
    }
    public List<FolderResponse> getSubFolders(String parentId, Long userId) {
        return folderRepository.findByUserIdAndParentFolderId(userId,parentId)
                .stream()
                .map(this::mapToFolderResponse)
                .toList();
    }
    public List<FolderResponse> getRootFolders(Long userId) {
        return folderRepository.findByUserIdAndParentFolderIdIsNull(userId)
                .stream()
                .map(this::mapToFolderResponse)
                .toList();
    }

    public FolderResponse renameFolder(String folderId , RenameFolderRequest request,
                                       Long userId){
        FolderEntity folder = folderRepository.findById(folderId).orElseThrow(
                ()-> new RuntimeException("Invalid FolderId")
        );
        if(!folder.getUserId().equals(userId)){
            throw new RuntimeException("UnAuthorized request...");
        }
        // 3. Validate name
        if (request.getName() == null || request.getName().isBlank()) {
            throw new RuntimeException("Invalid folder name");
        }
        folder.setName(request.getName());
        folder.setUpdatedAt(System.currentTimeMillis());
        FolderEntity saved = folderRepository.save(folder);
        return mapToFolderResponse(saved);
    }

    public List<FolderTreeResponse> getFolderTree(Long userId){
        List<FolderEntity> allFolders = folderRepository.findByUserId(userId);
        return buildTree(null , allFolders);
    }

    private List<FolderTreeResponse> buildTree(String parentId, List<FolderEntity> allFolders) {

        List<FolderTreeResponse> result = new ArrayList<>();

        for (FolderEntity folder : allFolders) {

            if (java.util.Objects.equals(parentId, folder.getParentFolderId())) {

                FolderTreeResponse node = new FolderTreeResponse();
                node.setName(folder.getName());
                node.setId(folder.getId());

                List<FolderTreeResponse> children = buildTree(folder.getId(), allFolders);
                node.setChildren(children);

                result.add(node);
            }
        }

        return result;
    }
    public void deleteFolder(String folderId, Long userId) {

        FolderEntity folder = folderRepository.findById(folderId)
                .orElseThrow(() -> new RuntimeException("Folder not found"));

        if (!folder.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        // delete the children first
        deleteRecursively(folderId, userId);
        // delete the current node
        folderRepository.deleteById(folderId);
    }

    private void deleteRecursively(String parentId, Long userId) {

        List<FolderEntity> children =
                folderRepository.findByUserIdAndParentFolderId(userId, parentId);

        for (FolderEntity child : children) {

            // delete deeper first
            deleteRecursively(child.getId(), userId);

            // delete this child
            folderRepository.deleteById(child.getId());
        }

        //  ALSO delete files inside this folder
        fileClient.deleteFilesByFolder(parentId, userId);
    }

    public FolderResponse toggleStar(String folderId, Long userId) {

        FolderEntity folder = folderRepository.findById(folderId)
                .orElseThrow(() -> new RuntimeException("Folder not found"));

        if (!folder.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        folder.setStarred(!folder.isStarred());
        folder.setUpdatedAt(System.currentTimeMillis());
        FolderEntity saved = folderRepository.save(folder);

        return mapToFolderResponse(saved);
    }

    public List<FolderResponse> getStarredFolders(Long userId) {

        return folderRepository.findByUserIdAndIsStarredTrue(userId)
                .stream()
                .map(this::mapToFolderResponse)
                .toList();
    }

    private FolderResponse mapToFolderResponse(FolderEntity saved) {
        FolderResponse folderResponse = new FolderResponse();
        folderResponse.setParentId(saved.getParentFolderId());
        folderResponse.setName(saved.getName());
        folderResponse.setId(saved.getId());
        return folderResponse;

    }

    public List<FolderResponse> searchFolders(String query, Long userId) {

        List<FolderEntity> folders =
                folderRepository.findByNameContainingAndUserId(query, userId);

        return folders.stream()
                .map(this::mapToFolderResponse)
                .toList();
    }
    public List<FolderResponse> getRecentFolders(Long userId) {

        List<FolderEntity> folders =
                folderRepository.findTop10ByUserIdOrderByUpdatedAtDesc(userId);

        return folders.stream()
                .map(this::mapToFolderResponse)
                .toList();
    }






}
