package org.cfs.folderservice.dto;


import lombok.Data;

@Data
public class FolderRequest {
    private String name;
    private String parentFolderId;

}
