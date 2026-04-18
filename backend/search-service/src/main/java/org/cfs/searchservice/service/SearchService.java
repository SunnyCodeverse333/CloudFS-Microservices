package org.cfs.searchservice.service;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import org.cfs.searchservice.clients.FileClient;
import org.cfs.searchservice.clients.FolderClient;
import org.cfs.searchservice.dto.FileResponse;
import org.cfs.searchservice.dto.FolderResponse;
import org.cfs.searchservice.dto.SearchResponse;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Getter @Setter
@AllArgsConstructor
public class SearchService {
    private final FileClient fileClient;
    private final FolderClient folderClient;

    public SearchResponse search( String query,Long userId){

        List<FileResponse> fileResponses = fileClient.searchFiles(query, userId);
        List<FolderResponse> folderResponses = folderClient.searchFolders(query, userId);
        SearchResponse response= new SearchResponse();
        response.setFiles(fileResponses);
        response.setFolders(folderResponses);
        return response;
    }
}
