package com.supersystem.librarysystem.Service;

import com.supersystem.librarysystem.entity.Reader;
import com.supersystem.librarysystem.mapper.ReaderMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReaderService {

    @Autowired
    private ReaderMapper readerMapper;

    // =====================
    // 查询全部
    // =====================
    public List<Reader> findAll() {
        return readerMapper.findAll();
    }

    // =====================
    // 添加读者
    // =====================
    public String addReader(Reader reader) {
        int result = readerMapper.add(reader);
        if (result > 0) {
            return "添加成功";
        }
        return "添加失败";
    }

    // =====================
    // 更新读者
    // =====================
    public String updateReader(Reader reader) {
        int result = readerMapper.update(reader);
        if (result > 0) {
            return "更新成功";
        }
        return "更新失败（可能不存在）";
    }

    // =====================
    // 删除读者
    // =====================
    public String deleteById(Integer id) {
        int result = readerMapper.deleteById(id);
        if (result > 0) {
            return "删除成功";
        }
        return "删除失败（可能不存在）";
    }

    // =====================
    // 多条件查询
    // =====================
    public List<Reader> search(String readerName, String readerType) {
        if (readerName != null && !readerName.isEmpty()) {
            return readerMapper.searchByName(readerName);
        }
        if (readerType != null && !readerType.isEmpty()) {
            return readerMapper.searchByType(readerType);
        }
        return readerMapper.findAll();
    }
}
