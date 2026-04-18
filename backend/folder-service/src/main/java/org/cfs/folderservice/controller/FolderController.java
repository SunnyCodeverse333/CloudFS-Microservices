package org.cfs.folderservice.controller;


import org.cfs.folderservice.dto.FolderRequest;
import org.cfs.folderservice.dto.FolderResponse;
import org.cfs.folderservice.dto.FolderTreeResponse;
import org.cfs.folderservice.dto.RenameFolderRequest;
import org.cfs.folderservice.service.FolderService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/folders")
public class FolderController {

    private final FolderService folderService;

    public FolderController(FolderService folderService) {
        this.folderService = folderService;
    }

    @PostMapping
    public ResponseEntity<FolderResponse> createFolder(@RequestBody FolderRequest request,
                                                       @RequestHeader("X-User-Id") Long userId){
        return ResponseEntity.ok(folderService.createFolder(request , userId));
    }
    @GetMapping
    public ResponseEntity<List<FolderResponse>> getFolders(
            @RequestHeader("X-User-Id") Long userId
    ) {
        return ResponseEntity.ok(folderService.getUserFolders(userId));
    }

    @GetMapping("/parent/{id}")
    public ResponseEntity<List<FolderResponse>> getSubFolders(
            @PathVariable String id,
            @RequestHeader("X-User-Id") Long userId
    ) {
        return ResponseEntity.ok(folderService.getSubFolders(id, userId));
    }
    @GetMapping("/root")
    public ResponseEntity<List<FolderResponse>> getRootFolders(
            @RequestHeader("X-User-Id") Long userId
    ) {
        return ResponseEntity.ok(folderService.getRootFolders(userId));
    }
    @GetMapping("/{id}")
    public ResponseEntity<FolderResponse> getFolderById(
            @PathVariable String id,
            @RequestHeader("X-User-Id") Long userId
    ) {
        FolderResponse folder = folderService.getFolderById(id, userId);
        return ResponseEntity.ok(folder);
    }

    @PutMapping("/{folderId}/rename")
    public ResponseEntity<FolderResponse> renameFolder(
            @PathVariable String folderId,
            @RequestBody RenameFolderRequest request,
            @RequestHeader("X-User-Id") Long userId

    ){
        return ResponseEntity.ok(folderService.renameFolder(folderId , request , userId));
    }

    @GetMapping("/tree")
    public ResponseEntity<List<FolderTreeResponse>> getTree(
            @RequestHeader("X-User-Id") Long userId
    ) {
        return ResponseEntity.ok(folderService.getFolderTree(userId));
    }
    @DeleteMapping("/{folderId}")
    public ResponseEntity<String> deleteFolder(
            @PathVariable String folderId,
            @RequestHeader("X-User-Id") Long userId
    ) {
        folderService.deleteFolder(folderId, userId);
        return ResponseEntity.ok("Deleted");
    }
    @GetMapping("/search")
    public List<FolderResponse> searchFolders(
            @RequestParam("q") String query,
            @RequestHeader("X-User-Id") Long userId
    ) {
        return folderService.searchFolders(query, userId);
    }

    @PutMapping("/{id}/star")
    public ResponseEntity<FolderResponse> toggleStar(
            @PathVariable String id,
            @RequestHeader("X-User-Id") Long userId
    ) {
        return ResponseEntity.ok(folderService.toggleStar(id, userId));
    }

    @GetMapping("/starred")
    public ResponseEntity<List<FolderResponse>> getStarredFolders(
            @RequestHeader("X-User-Id") Long userId
    ) {
        return ResponseEntity.ok(folderService.getStarredFolders(userId));
    }
    @GetMapping("/recent")
    public ResponseEntity<List<FolderResponse>> getRecentFolders(
            @RequestHeader("X-User-Id") Long userId
    ) {
        return ResponseEntity.ok(folderService.getRecentFolders(userId));
    }






}
