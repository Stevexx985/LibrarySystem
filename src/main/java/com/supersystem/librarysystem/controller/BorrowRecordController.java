package com.supersystem.librarysystem.controller;

import com.supersystem.librarysystem.entity.BorrowRecord;
import com.supersystem.librarysystem.Service.BorrowRecordService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
@CrossOrigin
@RestController
@RequestMapping("/api/borrow")
public class BorrowRecordController {

    @Autowired
    private BorrowRecordService borrowRecordService;

    // =====================
    // 查询全部借阅记录
    // =====================
    @GetMapping("/list")
    public List<BorrowRecord> list() {
        return borrowRecordService.findAll();
    }

    // =====================
    // 借书
    // =====================
    @PostMapping("/add")
    public String add(@RequestBody BorrowRecord borrowRecord) {
        return borrowRecordService.borrowBook(borrowRecord);
    }

    // =====================
    // 还书
    // =====================
    @PostMapping("/return/{id}")
    public String returnBook(@PathVariable Integer id) {
        return borrowRecordService.returnBook(id);
    }

    // =====================
    // 续借
    // =====================
    @PostMapping("/renew/{id}")
    public String renew(@PathVariable Integer id) {
        return borrowRecordService.renew(id);
    }

    // =====================
    // 丢失
    // =====================
    @PostMapping("/lost/{id}")
    public String lost(@PathVariable Integer id) {
        return borrowRecordService.markLost(id);
    }

    // =====================
    // 损坏
    // =====================
    @PostMapping("/damage/{id}")
    public String damage(@PathVariable Integer id) {
        return borrowRecordService.markDamage(id);
    }
}