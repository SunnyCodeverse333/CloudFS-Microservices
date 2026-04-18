package org.cfs.fileservice.controller;


import lombok.RequiredArgsConstructor;
import org.cfs.fileservice.dto.FileRequest;
import org.cfs.fileservice.dto.FileResponse;
import org.cfs.fileservice.dto.MoveFileRequest;
import org.cfs.fileservice.dto.RenameFileRequest;
import org.cfs.fileservice.service.FileService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileController {

    private final FileService fileService;

    // Upload
    @PostMapping
    public ResponseEntity<FileResponse> upload(
            @ModelAttribute FileRequest request,
            @RequestHeader("X-User-Id") Long userId
    ) throws IOException {
        return ResponseEntity.ok(fileService.upload(request, userId));
    }

    // Get all files of user
    @GetMapping
    public ResponseEntity<List<FileResponse>> getUserFiles(
            @RequestHeader("X-User-Id") Long userId
    ) {
        return ResponseEntity.ok(fileService.getUserFiles(userId));
    }

    // Get files by folder
    @GetMapping("/folder/{folderId}")
    public ResponseEntity<List<FileResponse>> getFilesByFolder(
            @PathVariable String folderId,
            @RequestHeader("X-User-Id") Long userId
    ) {
        return ResponseEntity.ok(fileService.getFilesByFolder(folderId, userId));
    }
    @GetMapping("/download/{fileId}")
    public ResponseEntity<byte[]> download(
            @PathVariable String fileId,
            @RequestHeader("X-User-Id") Long userId
    ) throws IOException {
        return fileService.downloadFile(fileId, userId);
    }

    // Delete file
    @DeleteMapping("/{id}")
    public ResponseEntity<String> delete(
            @PathVariable String id,
            @RequestHeader("X-User-Id") Long userId
    ) throws IOException {
        fileService.deleteFile(id, userId);
        return ResponseEntity.ok("Deleted");
    }
    @PutMapping("/{fileId}/move")
    public ResponseEntity<FileResponse> moveFile(
            @PathVariable String fileId,
                @RequestBody MoveFileRequest request,
            @RequestHeader("X-User-Id") Long userId
    ) {
        return ResponseEntity.ok(fileService.moveFile(fileId, request, userId));
    }

    @PutMapping("/{fileId}/rename")
    public ResponseEntity<FileResponse> renameFile( @PathVariable String fileId ,
                                                    @RequestBody RenameFileRequest request,
                                                    @RequestHeader("X-User-Id") Long userId

    ){
        return ResponseEntity.ok(fileService.renameFile(fileId , request , userId));
    }
    @GetMapping("/search")
    public List<FileResponse> searchFiles(
            @RequestParam("q") String query,
            @RequestHeader("X-User-Id") Long userId
    ) {
        return fileService.searchFiles(query, userId);
    }
    @DeleteMapping("/folder/{folderId}")
    public void deleteFilesByFolder(
            @PathVariable String folderId,
            @RequestHeader("X-User-Id") Long userId
    ) {
        fileService.deleteFilesByFolder(folderId, userId);
    }

    @PutMapping("/{id}/star")
    public ResponseEntity<FileResponse> toggleStar(
            @PathVariable String id,
            @RequestHeader("X-User-Id") Long userId
    ) {
        return ResponseEntity.ok(fileService.toggleStar(id, userId));
    }
    @GetMapping("/starred")
    public ResponseEntity<List<FileResponse>> getStarredFiles(
            @RequestHeader("X-User-Id") Long userId
    ) {
        return ResponseEntity.ok(fileService.getAllStarredFiles(userId));
    }
    @GetMapping("/recent")
    public ResponseEntity<List<FileResponse>> getRecentFiles(
            @RequestHeader("X-User-Id") Long userId
    ) {
        return ResponseEntity.ok(fileService.getRecentFiles(userId));
    }
    @GetMapping("/storage")
    public ResponseEntity<Long> getStorage(
            @RequestHeader("X-User-Id") Long userId
    ) {
        return ResponseEntity.ok(fileService.getStorageUsed(userId));
    }








}
