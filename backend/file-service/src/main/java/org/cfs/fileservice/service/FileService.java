package org.cfs.fileservice.service;

import lombok.RequiredArgsConstructor;
import org.cfs.fileservice.client.FolderClient;
import org.cfs.fileservice.dto.*;
import org.cfs.fileservice.model.FileMetadata;
import org.cfs.fileservice.repository.FileRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FileService {

    private final FileRepository fileRepository;
    private final FolderClient folderClient;

    @Value("${app.storage.max-size}")
    private long maxStorage;

    // convert String into Path object
    private final Path root = Paths.get("D:\\Storage");

    public FileResponse upload(FileRequest request, Long userId) throws IOException {
        // extract file

        MultipartFile file = request.getFile();

        if(file==null || file.isEmpty()){
            throw new RuntimeException("File is Empty...");
        }
        Long used = fileRepository.getTotalStorageUsed(userId);
        if (used == null) used = 0L;

        if (used + file.getSize() > maxStorage) {
            throw new RuntimeException("Storage limit exceeded");
        }
        if (!Files.exists(root)) {
            Files.createDirectories(root);
        }

        // create folder if not exists
        Path userFolder = root.resolve("user_"+ userId);
        if (!Files.exists(userFolder)) {
            Files.createDirectories(userFolder);
        }
        String originalName = file.getOriginalFilename();

        if (originalName == null || originalName.isBlank()) {
            throw new RuntimeException("Invalid file name");
        }
        originalName = Paths.get(originalName).getFileName().toString();
        String fileName = java.util.UUID.randomUUID() + "_" + originalName;

        Path filePath = userFolder.resolve(fileName);

        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        FileMetadata metadata = new FileMetadata();
        metadata.setName(originalName);
        metadata.setPath(filePath.toString());
        metadata.setFolderId(request.getFolderId());
        metadata.setUserId(userId);
        metadata.setSize(file.getSize());
        metadata.setContentType(file.getContentType());
        metadata.setCreatedAt(System.currentTimeMillis());
        metadata.setUpdatedAt(System.currentTimeMillis());

        FileMetadata saved = fileRepository.save(metadata);

        return mapToResponse(saved);
    }
    public ResponseEntity<byte[]> downloadFile(String id, Long userId) throws IOException {

        FileMetadata file = fileRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("File not found"));

        // security check
        if (!file.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        Path path = Paths.get(file.getPath());

        if (!Files.exists(path)) {
            throw new RuntimeException("File not found on disk");
        }
        // update the time stamp
        file.setUpdatedAt(System.currentTimeMillis());
        fileRepository.save(file);

        byte[] data = Files.readAllBytes(path);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + file.getName() + "\"")
                .contentType(MediaType.parseMediaType(file.getContentType()))
                .body(data);
    }

    public List<FileResponse> getUserFiles(Long userId) {
        return fileRepository.findByUserId(userId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    public FileResponse toggleStar(String fileId, Long userId) {

        FileMetadata file = fileRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found"));

        if (!file.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        file.setStarred(!file.isStarred());
        file.setUpdatedAt(System.currentTimeMillis());
        FileMetadata saved = fileRepository.save(file);

        return mapToResponse(saved);
    }

    // get starred files globally
    public List<FileResponse> getAllStarredFiles(Long userId) {

        List<FileMetadata> files =
                fileRepository.findByUserIdAndIsStarredTrue(userId);

        return files.stream()
                .map(this::mapToResponse)
                .toList();
    }
    public FileResponse renameFile(String fileId, RenameFileRequest request, Long userId) {
        FileMetadata file = fileRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("No file found"));

        if (!file.getUserId().equals(userId)) throw new RuntimeException("Unauthorized");

        String newName = request.getName();
        String oldName = file.getName();

        // 1. Extract the original extension (e.g., ".pdf")
        String extension = "";
        if (oldName.contains(".")) {
            extension = oldName.substring(oldName.lastIndexOf("."));
        }

        // 2. If the user provided a new name with a DIFFERENT extension or NO extension,
        //    strip their extension and force the original one back on.
        if (!newName.endsWith(extension)) {
            // Strip any extension they tried to add
            if (newName.contains(".")) {
                newName = newName.substring(0, newName.lastIndexOf("."));
            }
            newName += extension;
        }

        file.setName(newName);
        file.setUpdatedAt(System.currentTimeMillis());
        return mapToResponse(fileRepository.save(file));
    }

    public List<FileResponse> getFilesByFolder(String folderId, Long userId) {
        return fileRepository.findByFolderIdAndUserId(folderId, userId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public void deleteFile(String id, Long userId) throws IOException {
        FileMetadata file = fileRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("File not found"));

        if (!file.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        Path path = Paths.get(file.getPath());
        Files.deleteIfExists(path);
        fileRepository.deleteById(id);
    }
    public void deleteFilesByFolder(String folderId, Long userId) {

        List<FileMetadata> files =
                fileRepository.findByFolderIdAndUserId(folderId, userId);

        for (FileMetadata file : files) {

            // delete physical file
            Path path = Paths.get(file.getPath());
            try {
                Files.deleteIfExists(path);
            } catch (IOException e) {
                throw new RuntimeException("Failed to delete file");
            }

            // delete metadata
            fileRepository.deleteById(file.getId());
        }
    }

    public FileResponse moveFile(String fileId, MoveFileRequest request, Long userId) {

        // Get file
        FileMetadata fileMetadata = fileRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("No file found with id " + fileId));

        // Check ownership
        if (!fileMetadata.getUserId().equals(userId)) {
            throw new RuntimeException("Not Authorized...");
        }

        // Handle folder movement
        if (request.getFolderId() != null && !request.getFolderId().isBlank()) {

            FolderResponse folder;
            try {
                folder = folderClient.getFolder(request.getFolderId(), userId);
            } catch (Exception e) {
                throw new RuntimeException("Folder not found or unauthorized");
            }

            fileMetadata.setFolderId(folder.getId());

        } else {
            // move to root
            fileMetadata.setFolderId(null);
        }

        // Update timestamp (good practice)
        fileMetadata.setUpdatedAt(System.currentTimeMillis());

        //  Save changes
        FileMetadata saved = fileRepository.save(fileMetadata);

        //  Return response
        return mapToResponse(saved);
    }
    public List<FileResponse> searchFiles(String query, Long userId) {

        List<FileMetadata> files =
                fileRepository.findByNameContainingAndUserId(query, userId);

        return files.stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<FileResponse> getRecentFiles(Long userId) {

        List<FileMetadata> files =
                fileRepository.findTop10ByUserIdOrderByUpdatedAtDesc(userId);

        return files.stream()
                .map(this::mapToResponse)
                .toList();
    }
    public Long getStorageUsed(Long userId) {

        Long total = fileRepository.getTotalStorageUsed(userId);

        return total != null ? total : 0L;
    }


    private FileResponse mapToResponse(FileMetadata file) {
        FileResponse response = new FileResponse();
        response.setId(file.getId());
        response.setName(file.getName());
        response.setSize(file.getSize());
        response.setFolderId(file.getFolderId());

//        response.setPath(file.getPath());
        response.setPath("/api/files/" + file.getId());
        return response;
    }
}
