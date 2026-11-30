package com.studentattendance.repo;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;
import com.studentattendance.model.Student;
public interface StudentRepository extends MongoRepository<Student,String> {
  Optional<Student> findByRollNumberIgnoreCase(String rollNumber);
}
