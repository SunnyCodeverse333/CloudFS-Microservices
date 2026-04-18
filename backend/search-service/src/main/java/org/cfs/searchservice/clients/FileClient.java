package org.cfs.searchservice.clients;

import org.cfs.searchservice.dto.FileResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "file-service")
public interface FileClient {

    @GetMapping("/api/files/search")
    List<FileResponse> searchFiles(
            @RequestParam("q") String query,
            @RequestHeader("X-User-Id") Long id
    );

}
