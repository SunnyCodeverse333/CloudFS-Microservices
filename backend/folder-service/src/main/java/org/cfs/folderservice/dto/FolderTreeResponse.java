package org.cfs.folderservice.dto;


import lombok.Data;

import java.util.List;

@Data
public class FolderTreeResponse {
    private String id;
    private String name;
    private List<FolderTreeResponse> children;
}
