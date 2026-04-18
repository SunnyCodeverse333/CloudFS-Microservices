package org.cfs.folderservice.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "file-service")
public interface FileClient {
    @DeleteMapping("/api/files/folder/{folderId}")
    void deleteFilesByFolder(
            @PathVariable String folderId,
            @RequestHeader("X-User-Id") Long userId
    );


}
