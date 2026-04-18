package org.cfs.folderservice.dto;


import lombok.Data;

@Data
public class FolderResponse {
    private String id;
    private String name;
    private String parentId;
}
