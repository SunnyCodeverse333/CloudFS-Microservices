package org.cfs.fileservice.repository;

import org.cfs.fileservice.model.FileMetadata;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface FileRepository extends JpaRepository<FileMetadata, String> {

    List<FileMetadata>findByUserId(Long userId);
    List<FileMetadata>findByFolderIdAndUserId(String FolderId , Long userId);

    boolean existsByFolderIdAndUserId(String folderId , Long userId);
    List<FileMetadata   > findByNameContainingAndUserId(String name, Long userId);
    List<FileMetadata> findByUserIdAndIsStarredTrue(Long userId);
    List<FileMetadata> findTop10ByUserIdOrderByUpdatedAtDesc(Long userId);
    @Query("SELECT SUM(f.size) FROM FileMetadata f WHERE f.userId = :userId")
    Long getTotalStorageUsed(Long userId);

}
