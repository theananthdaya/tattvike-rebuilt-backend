export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      board_grade_exam_schedule: {
        Row: {
          board_grade_id: string | null
          created_at: string | null
          end_date: string
          exam_name: string
          id: string
          start_date: string
          updated_at: string | null
        }
        Insert: {
          board_grade_id?: string | null
          created_at?: string | null
          end_date: string
          exam_name: string
          id?: string
          start_date: string
          updated_at?: string | null
        }
        Update: {
          board_grade_id?: string | null
          created_at?: string | null
          end_date?: string
          exam_name?: string
          id?: string
          start_date?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "board_grade_exam_schedule_board_grade_id_fkey"
            columns: ["board_grade_id"]
            isOneToOne: false
            referencedRelation: "board_grades"
            referencedColumns: ["id"]
          },
        ]
      }
      board_grade_subject_lesson_topic_concepts: {
        Row: {
          board_grade_subject_lesson_topic_id: string | null
          created_at: string | null
          id: string
          order_number: number
          title: string
          updated_at: string | null
        }
        Insert: {
          board_grade_subject_lesson_topic_id?: string | null
          created_at?: string | null
          id?: string
          order_number: number
          title: string
          updated_at?: string | null
        }
        Update: {
          board_grade_subject_lesson_topic_id?: string | null
          created_at?: string | null
          id?: string
          order_number?: number
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "board_grade_subject_lesson_to_board_grade_subject_lesson_t_fkey"
            columns: ["board_grade_subject_lesson_topic_id"]
            isOneToOne: false
            referencedRelation: "board_grade_subject_lesson_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      board_grade_subject_lesson_topics: {
        Row: {
          board_grade_subject_lesson_id: string | null
          content: string | null
          created_at: string | null
          description: string | null
          id: string
          order_number: number
          title: string
          updated_at: string | null
        }
        Insert: {
          board_grade_subject_lesson_id?: string | null
          content?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          order_number: number
          title: string
          updated_at?: string | null
        }
        Update: {
          board_grade_subject_lesson_id?: string | null
          content?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          order_number?: number
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "board_grade_subject_lesson_to_board_grade_subject_lesson_i_fkey"
            columns: ["board_grade_subject_lesson_id"]
            isOneToOne: false
            referencedRelation: "board_grade_subject_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      board_grade_subject_lessons: {
        Row: {
          board_grade_subject_id: string | null
          created_at: string | null
          description: string | null
          id: string
          order_number: number
          title: string
          updated_at: string | null
        }
        Insert: {
          board_grade_subject_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          order_number: number
          title: string
          updated_at?: string | null
        }
        Update: {
          board_grade_subject_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          order_number?: number
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "board_grade_subject_lessons_board_grade_subject_id_fkey"
            columns: ["board_grade_subject_id"]
            isOneToOne: false
            referencedRelation: "board_grade_subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      board_grade_subject_topic_practice: {
        Row: {
          board_grade_subject_lesson_topic_id: string | null
          created_at: string | null
          id: string
          no_of_10mark_questions: number
          no_of_15mark_questions: number
          no_of_1mark_questions: number
          no_of_2mark_questions: number
          no_of_5mark_questions: number
          total_marks: number
          updated_at: string | null
        }
        Insert: {
          board_grade_subject_lesson_topic_id?: string | null
          created_at?: string | null
          id?: string
          no_of_10mark_questions: number
          no_of_15mark_questions: number
          no_of_1mark_questions: number
          no_of_2mark_questions: number
          no_of_5mark_questions: number
          total_marks: number
          updated_at?: string | null
        }
        Update: {
          board_grade_subject_lesson_topic_id?: string | null
          created_at?: string | null
          id?: string
          no_of_10mark_questions?: number
          no_of_15mark_questions?: number
          no_of_1mark_questions?: number
          no_of_2mark_questions?: number
          no_of_5mark_questions?: number
          total_marks?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "board_grade_subject_topic_practice_board_grade_subject_lesson_topic_id_fkey"
            columns: ["board_grade_subject_lesson_topic_id"]
            isOneToOne: false
            referencedRelation: "board_grade_subject_lesson_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      board_grade_subject_topic_questions: {
        Row: {
          board_grade_subject_lesson_topic_id: string | null
          correct_answer: string | null
          correct_option: number | null
          created_at: string | null
          explanation: string | null
          id: string
          image: string | null
          mark_category: number
          options: Json | null
          text: string
          type: string
          updated_at: string | null
        }
        Insert: {
          board_grade_subject_lesson_topic_id?: string | null
          correct_answer?: string | null
          correct_option?: number | null
          created_at?: string | null
          explanation?: string | null
          id?: string
          image?: string | null
          mark_category: number
          options?: Json | null
          text: string
          type: string
          updated_at?: string | null
        }
        Update: {
          board_grade_subject_lesson_topic_id?: string | null
          correct_answer?: string | null
          correct_option?: number | null
          created_at?: string | null
          explanation?: string | null
          id?: string
          image?: string | null
          mark_category?: number
          options?: Json | null
          text?: string
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "board_grade_subject_topic_que_board_grade_subject_lesson_t_fkey"
            columns: ["board_grade_subject_lesson_topic_id"]
            isOneToOne: false
            referencedRelation: "board_grade_subject_lesson_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      board_grade_subjects: {
        Row: {
          board_grade_id: string | null
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          title: string
          total_lessons: number | null
          updated_at: string | null
        }
        Insert: {
          board_grade_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          title: string
          total_lessons?: number | null
          updated_at?: string | null
        }
        Update: {
          board_grade_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          title?: string
          total_lessons?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "board_grade_subjects_board_grade_id_fkey"
            columns: ["board_grade_id"]
            isOneToOne: false
            referencedRelation: "board_grades"
            referencedColumns: ["id"]
          },
        ]
      }
      board_grades: {
        Row: {
          board_id: string | null
          created_at: string | null
          grade: number
          id: string
          updated_at: string | null
        }
        Insert: {
          board_id?: string | null
          created_at?: string | null
          grade: number
          id?: string
          updated_at?: string | null
        }
        Update: {
          board_id?: string | null
          created_at?: string | null
          grade?: number
          id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "board_grades_board_id_fkey"
            columns: ["board_id"]
            isOneToOne: false
            referencedRelation: "boards"
            referencedColumns: ["id"]
          },
        ]
      }
      boards: {
        Row: {
          country_code: string | null
          created_at: string | null
          description: string | null
          id: string
          title: string
          updated_at: string | null
        }
        Insert: {
          country_code?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          title: string
          updated_at?: string | null
        }
        Update: {
          country_code?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "boards_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "country_lookup"
            referencedColumns: ["code"]
          },
        ]
      }
      country_lookup: {
        Row: {
          code: string
          created_at: string | null
          name: string
          updated_at: string | null
        }
        Insert: {
          code: string
          created_at?: string | null
          name: string
          updated_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      groups: {
        Row: {
          created_at: string | null
          id: string
          title: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          first_name: string | null
          full_name: string | null
          grade: number | null
          id: string
          last_name: string | null
          role: Database["public"]["Enums"]["user_role"]
          school_id: string | null
          updated_at: string | null
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          first_name?: string | null
          full_name?: string | null
          grade?: number | null
          id: string
          last_name?: string | null
          role: Database["public"]["Enums"]["user_role"]
          school_id?: string | null
          updated_at?: string | null
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          first_name?: string | null
          full_name?: string | null
          grade?: number | null
          id?: string
          last_name?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          school_id?: string | null
          updated_at?: string | null
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      school_grade_exam_practice: {
        Row: {
          created_at: string | null
          id: string
          no_of_10mark_questions: number
          no_of_15mark_questions: number
          no_of_2mark_questions: number
          no_of_5mark_questions: number
          school_grade_exam_id: string | null
          total_marks: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          no_of_10mark_questions: number
          no_of_15mark_questions: number
          no_of_2mark_questions: number
          no_of_5mark_questions: number
          school_grade_exam_id?: string | null
          total_marks: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          no_of_10mark_questions?: number
          no_of_15mark_questions?: number
          no_of_2mark_questions?: number
          no_of_5mark_questions?: number
          school_grade_exam_id?: string | null
          total_marks?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "school_grade_exam_practice_school_grade_exam_id_fkey"
            columns: ["school_grade_exam_id"]
            isOneToOne: false
            referencedRelation: "school_grade_exams"
            referencedColumns: ["id"]
          },
        ]
      }
      school_grade_exam_practice_questions: {
        Row: {
          board_grade_subject_topic_question_id: string | null
          created_at: string | null
          id: string
          school_grade_exam_practice_id: string | null
          updated_at: string | null
        }
        Insert: {
          board_grade_subject_topic_question_id?: string | null
          created_at?: string | null
          id?: string
          school_grade_exam_practice_id?: string | null
          updated_at?: string | null
        }
        Update: {
          board_grade_subject_topic_question_id?: string | null
          created_at?: string | null
          id?: string
          school_grade_exam_practice_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "school_grade_exam_practice_qu_board_grade_subject_topic_qu_fkey"
            columns: ["board_grade_subject_topic_question_id"]
            isOneToOne: false
            referencedRelation: "board_grade_subject_topic_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_grade_exam_practice_qu_school_grade_exam_practice_i_fkey"
            columns: ["school_grade_exam_practice_id"]
            isOneToOne: false
            referencedRelation: "school_grade_exam_practice"
            referencedColumns: ["id"]
          },
        ]
      }
      school_grade_exam_schedule: {
        Row: {
          created_at: string | null
          end_date: string
          exam_name: string
          id: string
          school_grade_id: string | null
          start_date: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          end_date: string
          exam_name: string
          id?: string
          school_grade_id?: string | null
          start_date: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          end_date?: string
          exam_name?: string
          id?: string
          school_grade_id?: string | null
          start_date?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "school_grade_exam_schedules_school_grade_id_fkey"
            columns: ["school_grade_id"]
            isOneToOne: false
            referencedRelation: "school_grades"
            referencedColumns: ["id"]
          },
        ]
      }
      school_grade_exam_topics: {
        Row: {
          board_grade_subject_lesson_topic_id: string | null
          created_at: string | null
          id: string
          mapped_by_name: string | null
          mapped_by_user_id: string | null
          school_grade_exam_id: string | null
          school_grade_subject_id: string | null
          updated_at: string | null
        }
        Insert: {
          board_grade_subject_lesson_topic_id?: string | null
          created_at?: string | null
          id?: string
          mapped_by_name?: string | null
          mapped_by_user_id?: string | null
          school_grade_exam_id?: string | null
          school_grade_subject_id?: string | null
          updated_at?: string | null
        }
        Update: {
          board_grade_subject_lesson_topic_id?: string | null
          created_at?: string | null
          id?: string
          mapped_by_name?: string | null
          mapped_by_user_id?: string | null
          school_grade_exam_id?: string | null
          school_grade_subject_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "school_grade_exam_topics_board_grade_subject_lesson_topic__fkey"
            columns: ["board_grade_subject_lesson_topic_id"]
            isOneToOne: false
            referencedRelation: "board_grade_subject_lesson_topics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_grade_exam_topics_mapped_by_user_id_fkey"
            columns: ["mapped_by_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_grade_exam_topics_school_grade_exam_id_fkey"
            columns: ["school_grade_exam_id"]
            isOneToOne: false
            referencedRelation: "school_grade_exams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_grade_exam_topics_school_grade_subject_id_fkey"
            columns: ["school_grade_subject_id"]
            isOneToOne: false
            referencedRelation: "school_grade_subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      school_grade_exams: {
        Row: {
          created_at: string | null
          date: string
          id: string
          school_grade_exam_schedule_id: string | null
          school_grade_subject_id: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          date: string
          id?: string
          school_grade_exam_schedule_id?: string | null
          school_grade_subject_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          date?: string
          id?: string
          school_grade_exam_schedule_id?: string | null
          school_grade_subject_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "school_grade_exams_school_grade_exam_schedule_id_fkey"
            columns: ["school_grade_exam_schedule_id"]
            isOneToOne: false
            referencedRelation: "school_grade_exam_schedule"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_grade_exams_school_grade_subject_id_fkey"
            columns: ["school_grade_subject_id"]
            isOneToOne: false
            referencedRelation: "school_grade_subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      school_grade_subjects: {
        Row: {
          board_grade_subject_id: string | null
          created_at: string | null
          id: string
          school_grade_id: string | null
          teacher_id: string | null
          updated_at: string | null
        }
        Insert: {
          board_grade_subject_id?: string | null
          created_at?: string | null
          id?: string
          school_grade_id?: string | null
          teacher_id?: string | null
          updated_at?: string | null
        }
        Update: {
          board_grade_subject_id?: string | null
          created_at?: string | null
          id?: string
          school_grade_id?: string | null
          teacher_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "school_grade_subject_board_grade_subject_id_fkey"
            columns: ["board_grade_subject_id"]
            isOneToOne: false
            referencedRelation: "board_grade_subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_grade_subject_school_grade_id_fkey"
            columns: ["school_grade_id"]
            isOneToOne: false
            referencedRelation: "school_grades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_grade_subject_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      school_grades: {
        Row: {
          created_at: string | null
          grade: number
          id: string
          school_id: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          grade: number
          id?: string
          school_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          grade?: number
          id?: string
          school_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "school_grades_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      schools: {
        Row: {
          board_id: string | null
          created_at: string | null
          group_id: string | null
          id: string
          title: string
          updated_at: string | null
        }
        Insert: {
          board_id?: string | null
          created_at?: string | null
          group_id?: string | null
          id?: string
          title: string
          updated_at?: string | null
        }
        Update: {
          board_id?: string | null
          created_at?: string | null
          group_id?: string | null
          id?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "school_board_id_fkey"
            columns: ["board_id"]
            isOneToOne: false
            referencedRelation: "boards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      student_exam_practice: {
        Row: {
          attempt: number
          created_at: string | null
          id: string
          marks: number
          no_of_questions: number
          results: number
          school_grade_exam_practice_id: string | null
          score_percentage: number | null
          status: string | null
          total_marks: number
          total_time: number
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          attempt: number
          created_at?: string | null
          id?: string
          marks: number
          no_of_questions: number
          results: number
          school_grade_exam_practice_id?: string | null
          score_percentage?: number | null
          status?: string | null
          total_marks: number
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          attempt?: number
          created_at?: string | null
          id?: string
          marks?: number
          no_of_questions?: number
          results?: number
          school_grade_exam_practice_id?: string | null
          score_percentage?: number | null
          status?: string | null
          total_marks?: number
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_exam_practice_school_grade_exam_practice_id_fkey"
            columns: ["school_grade_exam_practice_id"]
            isOneToOne: false
            referencedRelation: "school_grade_exam_practice"
            referencedColumns: ["id"]
          },
        ]
      }
      student_exam_practice_answers: {
        Row: {
          board_grade_subject_topic_question_id: string | null
          created_at: string | null
          explanation: string | null
          id: string
          is_correct: string
          marks: number
          option_answer: number | null
          student_exam_practice_id: string | null
          suggested_topic_id: string | null
          text_answer: string | null
          updated_at: string | null
        }
        Insert: {
          board_grade_subject_topic_question_id?: string | null
          created_at?: string | null
          explanation?: string | null
          id?: string
          is_correct: string
          marks: number
          option_answer?: number | null
          student_exam_practice_id?: string | null
          suggested_topic_id?: string | null
          text_answer?: string | null
          updated_at?: string | null
        }
        Update: {
          board_grade_subject_topic_question_id?: string | null
          created_at?: string | null
          explanation?: string | null
          id?: string
          is_correct?: string
          marks?: number
          option_answer?: number | null
          student_exam_practice_id?: string | null
          suggested_topic_id?: string | null
          text_answer?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_exam_practice_answer_board_grade_subject_topic_que_fkey"
            columns: ["board_grade_subject_topic_question_id"]
            isOneToOne: false
            referencedRelation: "board_grade_subject_topic_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_exam_practice_answer_student_exam_practice_id_fkey"
            columns: ["student_exam_practice_id"]
            isOneToOne: false
            referencedRelation: "student_exam_practice"
            referencedColumns: ["id"]
          },
        ]
      }
      student_exam_progress: {
        Row: {
          created_at: string | null
          id: string
          school_grade_exam_id: string | null
          status: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          school_grade_exam_id?: string | null
          status: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          school_grade_exam_id?: string | null
          status?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_exam_progress_school_grade_exam_id_fkey"
            columns: ["school_grade_exam_id"]
            isOneToOne: false
            referencedRelation: "school_grade_exams"
            referencedColumns: ["id"]
          },
        ]
      }
      student_exam_topic_concept_progress: {
        Row: {
          board_grade_subject_lesson_topic_concept_id: string | null
          created_at: string | null
          id: string
          is_reviewed: boolean | null
          reviewed_at: string | null
          school_grade_exam_topic_id: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          board_grade_subject_lesson_topic_concept_id?: string | null
          created_at?: string | null
          id?: string
          is_reviewed?: boolean | null
          reviewed_at?: string | null
          school_grade_exam_topic_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          board_grade_subject_lesson_topic_concept_id?: string | null
          created_at?: string | null
          id?: string
          is_reviewed?: boolean | null
          reviewed_at?: string | null
          school_grade_exam_topic_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_exam_topic_concept_pr_board_grade_subject_lesson_t_fkey"
            columns: ["board_grade_subject_lesson_topic_concept_id"]
            isOneToOne: false
            referencedRelation: "board_grade_subject_lesson_topic_concepts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_exam_topic_concept_prog_school_grade_exam_topic_id_fkey"
            columns: ["school_grade_exam_topic_id"]
            isOneToOne: false
            referencedRelation: "school_grade_exam_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      student_exam_topic_progress: {
        Row: {
          created_at: string | null
          id: string
          school_grade_exam_topic_id: string | null
          status: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          school_grade_exam_topic_id?: string | null
          status: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          school_grade_exam_topic_id?: string | null
          status?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_exam_topic_progress_school_grade_exam_topic_id_fkey"
            columns: ["school_grade_exam_topic_id"]
            isOneToOne: false
            referencedRelation: "school_grade_exam_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      student_topic_concept_progress: {
        Row: {
          board_grade_subject_lesson_topic_concept_id: string | null
          board_grade_subject_lesson_topic_id: string | null
          created_at: string | null
          id: string
          is_reviewed: boolean | null
          reviewed_at: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          board_grade_subject_lesson_topic_concept_id?: string | null
          board_grade_subject_lesson_topic_id?: string | null
          created_at?: string | null
          id?: string
          is_reviewed?: boolean | null
          reviewed_at?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          board_grade_subject_lesson_topic_concept_id?: string | null
          board_grade_subject_lesson_topic_id?: string | null
          created_at?: string | null
          id?: string
          is_reviewed?: boolean | null
          reviewed_at?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_topic_concept_progre_board_grade_subject_lesson_t_fkey1"
            columns: ["board_grade_subject_lesson_topic_concept_id"]
            isOneToOne: false
            referencedRelation: "board_grade_subject_lesson_topic_concepts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_topic_concept_progres_board_grade_subject_lesson_t_fkey"
            columns: ["board_grade_subject_lesson_topic_id"]
            isOneToOne: false
            referencedRelation: "board_grade_subject_lesson_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      student_topic_practice: {
        Row: {
          attempt: number
          board_grade_subject_lesson_topic_id: string | null
          created_at: string | null
          id: string
          marks: number
          no_of_questions: number
          results: number
          score_percentage: number | null
          status: string | null
          total_marks: number
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          attempt: number
          board_grade_subject_lesson_topic_id?: string | null
          created_at?: string | null
          id?: string
          marks: number
          no_of_questions: number
          results: number
          score_percentage?: number | null
          status?: string | null
          total_marks: number
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          attempt?: number
          board_grade_subject_lesson_topic_id?: string | null
          created_at?: string | null
          id?: string
          marks?: number
          no_of_questions?: number
          results?: number
          score_percentage?: number | null
          status?: string | null
          total_marks?: number
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_topic_practice_board_grade_subject_lesson_topic_id_fkey"
            columns: ["board_grade_subject_lesson_topic_id"]
            isOneToOne: false
            referencedRelation: "board_grade_subject_lesson_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      student_topic_practice_answers: {
        Row: {
          board_grade_subject_topic_question_id: string | null
          created_at: string | null
          explanation: string | null
          id: string
          is_correct: string
          marks: number
          option_answer: number | null
          student_topic_practice_id: string | null
          suggested_topic_id: string | null
          text_answer: string | null
          updated_at: string | null
        }
        Insert: {
          board_grade_subject_topic_question_id?: string | null
          created_at?: string | null
          explanation?: string | null
          id?: string
          is_correct: string
          marks: number
          option_answer?: number | null
          student_topic_practice_id?: string | null
          suggested_topic_id?: string | null
          text_answer?: string | null
          updated_at?: string | null
        }
        Update: {
          board_grade_subject_topic_question_id?: string | null
          created_at?: string | null
          explanation?: string | null
          id?: string
          is_correct?: string
          marks?: number
          option_answer?: number | null
          student_topic_practice_id?: string | null
          suggested_topic_id?: string | null
          text_answer?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_topic_practice_answer_board_grade_subject_topic_qu_fkey"
            columns: ["board_grade_subject_topic_question_id"]
            isOneToOne: false
            referencedRelation: "board_grade_subject_topic_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_topic_practice_answer_student_topic_practice_id_fkey"
            columns: ["student_topic_practice_id"]
            isOneToOne: false
            referencedRelation: "student_topic_practice"
            referencedColumns: ["id"]
          },
        ]
      }
      student_topic_progress: {
        Row: {
          board_grade_subject_lesson_topic_id: string | null
          created_at: string | null
          id: string
          last_revised_at: string | null
          practice_attempts: number | null
          status: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          board_grade_subject_lesson_topic_id?: string | null
          created_at?: string | null
          id?: string
          last_revised_at?: string | null
          practice_attempts?: number | null
          status: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          board_grade_subject_lesson_topic_id?: string | null
          created_at?: string | null
          id?: string
          last_revised_at?: string | null
          practice_attempts?: number | null
          status?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_topic_progress_board_grade_subject_lesson_topic_id_fkey"
            columns: ["board_grade_subject_lesson_topic_id"]
            isOneToOne: false
            referencedRelation: "board_grade_subject_lesson_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      student_topic_revision_chat_messages: {
        Row: {
          topic_id: string | null
          is_exam_topic: boolean | null
          content: string
          created_at: string | null
          id: string
          is_highlighted: boolean | null
          sender: string
          suggested_questions: Json | null
          user_id: string | null
        }
        Insert: {
          topic_id?: string | null
          is_exam_topic?: boolean | null
          content: string
          created_at?: string | null
          id?: string
          is_highlighted?: boolean | null
          sender: string
          suggested_questions?: Json | null
          user_id?: string | null
        }
        Update: {
          topic_id?: string | null
          is_exam_topic?: boolean | null
          content?: string
          created_at?: string | null
          id?: string
          is_highlighted?: boolean | null
          sender?: string
          suggested_questions?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role:
        | "platform_admin"
        | "platform_teacher"
        | "school_admin"
        | "school_teacher"
        | "student"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      user_role: [
        "platform_admin",
        "platform_teacher",
        "school_admin",
        "school_teacher",
        "student",
      ],
    },
  },
} as const
