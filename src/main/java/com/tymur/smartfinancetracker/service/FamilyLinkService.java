package com.tymur.smartfinancetracker.service;

import com.tymur.smartfinancetracker.model.FamilyLink;
import com.tymur.smartfinancetracker.model.FamilyLinkStatus;
import com.tymur.smartfinancetracker.model.User;
import com.tymur.smartfinancetracker.model.UserRole;
import com.tymur.smartfinancetracker.repository.FamilyLinkRepository;
import com.tymur.smartfinancetracker.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class FamilyLinkService {

    private final FamilyLinkRepository familyLinkRepository;
    private final UserRepository userRepository;

    public FamilyLinkService(FamilyLinkRepository familyLinkRepository, UserRepository userRepository) {
        this.familyLinkRepository = familyLinkRepository;
        this.userRepository = userRepository;
    }

    // ==================================================
    // INVITE CHILD
    // Creates a pending family link between parent and child.
    // ==================================================
    public FamilyLink inviteChild(String parentEmail, String childEmail) {
        if (parentEmail == null || parentEmail.isBlank()) {
            throw new RuntimeException("Parent email is required");
        }

        if (childEmail == null || childEmail.isBlank()) {
            throw new RuntimeException("Child email is required");
        }

        if (parentEmail.equalsIgnoreCase(childEmail)) {
            throw new RuntimeException("Parent and child cannot be the same user");
        }

        User parent = userRepository.findByEmail(parentEmail)
                .orElseThrow(() -> new RuntimeException("Parent not found"));

        User child = userRepository.findByEmail(childEmail)
                .orElseThrow(() -> new RuntimeException("Child not found"));

        familyLinkRepository.findByParentAndChild(parent, child).ifPresent(existingLink -> {
            if (existingLink.getStatus() == FamilyLinkStatus.PENDING ||
                    existingLink.getStatus() == FamilyLinkStatus.ACTIVE) {
                throw new RuntimeException("Family link already exists");
            }
        });

        parent.setRole(UserRole.PARENT);
        child.setRole(UserRole.CHILD);

        userRepository.save(parent);
        userRepository.save(child);

        FamilyLink familyLink = new FamilyLink();
        familyLink.setParent(parent);
        familyLink.setChild(child);
        familyLink.setStatus(FamilyLinkStatus.PENDING);
        familyLink.setCreatedAt(LocalDateTime.now());

        return familyLinkRepository.save(familyLink);
    }

    // ==================================================
    // ACCEPT INVITE
    // Changes a pending family link to active.
    // ==================================================
    public FamilyLink acceptInvite(Long linkId, String childEmail) {
        FamilyLink familyLink = familyLinkRepository.findById(linkId)
                .orElseThrow(() -> new RuntimeException("Family link not found"));

        if (!familyLink.getChild().getEmail().equalsIgnoreCase(childEmail)) {
            throw new RuntimeException("You cannot accept this invite");
        }

        familyLink.setStatus(FamilyLinkStatus.ACTIVE);
        return familyLinkRepository.save(familyLink);
    }

    // ==================================================
    // GET CHILDREN
    // Returns active child participants for a parent.
    // ==================================================
    public List<FamilyLink> getMyChildren(String parentEmail) {
        User parent = userRepository.findByEmail(parentEmail)
                .orElseThrow(() -> new RuntimeException("Parent not found"));

        return familyLinkRepository.findByParentAndStatus(parent, FamilyLinkStatus.ACTIVE);
    }

    // ==================================================
    // GET PENDING INVITES
    // Returns pending invitations for a child.
    // ==================================================
    public List<FamilyLink> getMyPendingInvites(String childEmail) {
        User child = userRepository.findByEmail(childEmail)
                .orElseThrow(() -> new RuntimeException("Child not found"));

        return familyLinkRepository.findByChildAndStatus(child, FamilyLinkStatus.PENDING);
    }

    // ==================================================
    // GET PARENTS
    // Returns active parent links for a child.
    // ==================================================
    public List<FamilyLink> getMyParents(String childEmail) {
        User child = userRepository.findByEmail(childEmail)
                .orElseThrow(() -> new RuntimeException("Child not found"));

        return familyLinkRepository.findByChildAndStatus(child, FamilyLinkStatus.ACTIVE);
    }

    // ==================================================
    // CHECK FAMILY LINK
    // Checks whether the parent controls the selected child.
    // ==================================================
    public boolean isParentLinkedToChild(String parentEmail, Long childId) {
        User parent = userRepository.findByEmail(parentEmail)
                .orElseThrow(() -> new RuntimeException("Parent not found"));

        User child = userRepository.findById(childId)
                .orElseThrow(() -> new RuntimeException("Child not found"));

        return familyLinkRepository.existsByParentAndChildAndStatus(
                parent,
                child,
                FamilyLinkStatus.ACTIVE
        );
    }

    // ==================================================
    // DELETE FAMILY LINK
    // Deletes an active family link only if the logged-in parent owns it.
    // ==================================================
    public void deleteFamilyLink(Long linkId, String parentEmail) {
        if (parentEmail == null || parentEmail.isBlank()) {
            throw new RuntimeException("Parent email is required");
        }

        FamilyLink familyLink = familyLinkRepository.findById(linkId)
                .orElseThrow(() -> new RuntimeException("Family link not found"));

        if (!familyLink.getParent().getEmail().equalsIgnoreCase(parentEmail)) {
            throw new RuntimeException("You are not allowed to delete this family link");
        }

        if (familyLink.getStatus() != FamilyLinkStatus.ACTIVE) {
            throw new RuntimeException("Only active family links can be deleted");
        }

        familyLinkRepository.delete(familyLink);
    }
}
