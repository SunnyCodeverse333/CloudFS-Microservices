package org.cfs.searchservice.clients;


import org.cfs.searchservice.dto.FolderResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "folder-service")
public interface FolderClient {

    @GetMapping("/api/folders/search")
    List<FolderResponse> searchFolders(
            @RequestParam("q") String query,
            @RequestHeader("X-User-Id") Long id
    );
}
