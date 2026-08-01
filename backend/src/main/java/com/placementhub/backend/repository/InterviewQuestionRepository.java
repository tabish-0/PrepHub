package com.placementhub.backend.repository;

import com.placementhub.backend.entity.InterviewQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface InterviewQuestionRepository extends JpaRepository<InterviewQuestion, Long> {

    @Query("SELECT q.questionText FROM InterviewQuestion q WHERE q.session.user.email = :email")
    List<String> findAllQuestionTextsByUserEmail(@Param("email") String email);
}