package org.cfs.fileservice.client;


import org.cfs.fileservice.dto.FolderResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "folder-service")
public interface FolderClient {
    @GetMapping("/api/folders/{id}")
    FolderResponse getFolder(
            @PathVariable String id,
            @RequestHeader("X-User-id") Long userId
    );


}
// converts to
//URL: http://folder-service/api/folders/abc
//Method: GET
//Headers:
//    X-User-Id: 101

// functionality
//URL building
//header adding
//HTTP calling
//JSON conversion