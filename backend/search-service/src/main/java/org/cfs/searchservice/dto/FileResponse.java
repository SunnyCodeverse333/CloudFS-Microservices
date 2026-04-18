package org.cfs.searchservice.dto;


import lombok.Data;

@Data
public class FileResponse {
    private String id;
    private String name;
    private Long size;
    private String folderId;
    private String path;

}
