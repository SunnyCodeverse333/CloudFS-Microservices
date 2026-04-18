package org.cfs.fileservice.model;


import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "files")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class FileMetadata {


    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    private String name;
    private String path;
    private String folderId;
    private Long userId;

    private Long size;
    private String contentType;
    private Long createdAt;
    private Long updatedAt;
    private boolean isStarred;
}
