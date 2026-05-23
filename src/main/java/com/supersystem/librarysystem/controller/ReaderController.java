package com.supersystem.librarysystem.controller;

import com.supersystem.librarysystem.entity.Reader;
import com.supersystem.librarysystem.Service.ReaderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin
@RestController
@RequestMapping("/api/readers")
public class ReaderController {

    @Autowired
    private ReaderService readerService;

    // =====================
    // 查询全部 + 多条件查询
    // GET /api/readers?readerName=&readerType=&page=&pageSize=
    // =====================
    @GetMapping
    public Map<String, Object> list(
            @RequestParam(required = false) String readerName,
            @RequestParam(required = false) String readerType,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {

        List<Reader> list;
        if (readerName != null || readerType != null) {
            list = readerService.search(readerName, readerType);
        } else {
            list = readerService.findAll();
        }

        Map<String, Object> data = new HashMap<>();
        data.put("list", list);
        data.put("total", list.size());
        data.put("page", page);
        data.put("pageSize", pageSize);

        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("data", data);
        result.put("message", "查询成功");
        return result;
    }

    // =====================
    // 新增读者
    // POST /api/readers
    // =====================
    @PostMapping
    public Map<String, Object> add(@RequestBody Reader reader) {
        String msg = readerService.addReader(reader);
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", msg);
        return result;
    }

    // =====================
    // 修改读者
    // PUT /api/readers
    // =====================
    @PutMapping
    public Map<String, Object> update(@RequestBody Reader reader) {
        String msg = readerService.updateReader(reader);
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", msg);
        return result;
    }

    // =====================
    // 删除读者
    // DELETE /api/readers/{id}
    // =====================
    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Integer id) {
        String msg = readerService.deleteById(id);
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", msg);
        return result;
    }
}
