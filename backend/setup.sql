CREATE DATABASE IF NOT EXISTS algoforge;
USE algoforge;

CREATE TABLE IF NOT EXISTS problems (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  difficulty ENUM('Easy', 'Medium', 'Hard') NOT NULL,
  topic VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  examples JSON NOT NULL,
  constraints TEXT NOT NULL,
  test_cases JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS submissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  problem_id INT NOT NULL,
  language VARCHAR(50) NOT NULL,
  code TEXT NOT NULL,
  status ENUM('Accepted','Wrong Answer','TLE','Runtime Error') NOT NULL,
  passed_cases INT DEFAULT 0,
  total_cases INT DEFAULT 0,
  feedback TEXT,
  runtime_ms INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS hints (
  id INT AUTO_INCREMENT PRIMARY KEY,
  problem_id INT NOT NULL,
  hint_text TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE
);
