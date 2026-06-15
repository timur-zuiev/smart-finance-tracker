package com.tymur.smartfinancetracker.repository;

import com.tymur.smartfinancetracker.model.FamilyLink;
import com.tymur.smartfinancetracker.model.FamilyLinkStatus;
import com.tymur.smartfinancetracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FamilyLinkRepository extends JpaRepository<FamilyLink, Long> {

    List<FamilyLink> findByParent(User parent);

    List<FamilyLink> findByChild(User child);

    List<FamilyLink> findByParentAndStatus(User parent, FamilyLinkStatus status);

    List<FamilyLink> findByChildAndStatus(User child, FamilyLinkStatus status);

    Optional<FamilyLink> findByParentAndChild(User parent, User child);

    boolean existsByParentAndChildAndStatus(User parent, User child, FamilyLinkStatus status);
}