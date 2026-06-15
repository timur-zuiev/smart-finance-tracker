package com.tymur.smartfinancetracker.controller;

import com.tymur.smartfinancetracker.dto.FamilyInviteRequest;
import com.tymur.smartfinancetracker.model.FamilyLink;
import com.tymur.smartfinancetracker.service.FamilyLinkService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/family-links")
@CrossOrigin
public class FamilyLinkController {

    private final FamilyLinkService familyLinkService;

    public FamilyLinkController(FamilyLinkService familyLinkService) {
        this.familyLinkService = familyLinkService;
    }

    // ==================================================
    // INVITE CHILD
    // Creates a pending family link between parent and child.
    // ==================================================
    @PostMapping("/invite")
    public FamilyLink inviteChild(@RequestBody FamilyInviteRequest request) {
        return familyLinkService.inviteChild(
                request.getParentEmail(),
                request.getChildEmail()
        );
    }

    // ==================================================
    // ACCEPT INVITE
    // Allows the invited child to accept a pending family link.
    // ==================================================
    @PostMapping("/{id}/accept")
    public FamilyLink acceptInvite(@PathVariable Long id, @RequestParam String childEmail) {
        return familyLinkService.acceptInvite(id, childEmail);
    }

    // ==================================================
    // GET CHILDREN
    // Returns active child participants controlled by the parent.
    // ==================================================
    @GetMapping("/my-children")
    public List<FamilyLink> getMyChildren(@RequestParam String parentEmail) {
        return familyLinkService.getMyChildren(parentEmail);
    }

    // ==================================================
    // GET PENDING INVITES
    // Returns pending family invitations for the current child user.
    // ==================================================
    @GetMapping("/my-pending")
    public List<FamilyLink> getMyPendingInvites(@RequestParam String childEmail) {
        return familyLinkService.getMyPendingInvites(childEmail);
    }

    // ==================================================
    // GET PARENTS
    // Returns active parent links for the current child user.
    // ==================================================
    @GetMapping("/my-parents")
    public List<FamilyLink> getMyParents(@RequestParam String childEmail) {
        return familyLinkService.getMyParents(childEmail);
    }

    // ==================================================
    // DELETE FAMILY LINK
    // Removes an active child participant from the parent's control list.
    // ==================================================
    @DeleteMapping("/{id}")
    public void deleteFamilyLink(
            @PathVariable Long id,
            @RequestParam String parentEmail
    ) {
        familyLinkService.deleteFamilyLink(id, parentEmail);
    }
}
