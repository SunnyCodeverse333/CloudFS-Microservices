package org.cfs.folderservice.repository;

import org.cfs.folderservice.model.FolderEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FolderRepository extends JpaRepository<FolderEntity,String> {

    List<FolderEntity> findByUserId(Long userId);
    List<FolderEntity> findByUserIdAndParentFolderId(Long userId , String parentId);
    List<FolderEntity> findByUserIdAndName(Long userId , String name);
    List<FolderEntity> findByUserIdAndParentFolderIdIsNull(Long userId);
    List<FolderEntity> findByNameContainingAndUserId(String name, Long userId);
    List<FolderEntity> findByUserIdAndIsStarredTrue(Long userId);
    List<FolderEntity> findTop10ByUserIdOrderByUpdatedAtDesc(Long userId);

}
