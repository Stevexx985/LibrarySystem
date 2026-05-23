package com.supersystem.librarysystem.controller;

import com.supersystem.librarysystem.Service.CompensationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
@CrossOrigin
@RestController
@RequestMapping("/compensation")
public class CompensationController {

    @Autowired
    private CompensationService compensationService;

    // 超期赔偿
    @PostMapping("/overdue/{borrowId}")
    public String overdue(@PathVariable Integer borrowId) {
        return compensationService.generateCompensation(borrowId, "OVERDUE");
    }

    // 丢失赔偿
    @PostMapping("/lost/{borrowId}")
    public String lost(@PathVariable Integer borrowId) {
        return compensationService.generateCompensation(borrowId, "LOST");
    }

    // 损坏赔偿
    @PostMapping("/damage/{borrowId}")
    public String damage(@PathVariable Integer borrowId) {
        return compensationService.generateCompensation(borrowId, "DAMAGE");
    }
}