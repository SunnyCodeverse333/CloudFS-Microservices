package org.cfs.searchservice.dto;

import lombok.Data;

import java.util.List;

@Data
public class SearchResponse {
    private List<FileResponse> files;
    private List<FolderResponse> folders;
}
