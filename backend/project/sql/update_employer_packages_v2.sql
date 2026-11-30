-- Script cập nhật gói dịch vụ Nhà tuyển dụng (Phương án A: Tạo bản gói mới & ẩn bản cũ)
-- Mục tiêu:
--   1. Không xóa dữ liệu gói cũ để các Subscription đã mua và Order PENDING cũ vẫn giữ nguyên giá & quyền lợi.
--   2. Không tạo gói trùng nếu chạy script nhiều lần (idempotent).

START TRANSACTION;

-- Bước 1: Ẩn các gói cũ đang mở bán (trừ trường hợp đã là 3 gói mới đúng cấu hình)
UPDATE packages
SET is_active = 0
WHERE is_active = 1
  AND NOT (
    (name = 'Basic' AND price = 500000.00 AND duration_days = 30 AND job_post_limit = 5 AND cv_view_limit = 20)
    OR (name = 'Pro' AND price = 1200000.00 AND duration_days = 30 AND job_post_limit = 15 AND cv_view_limit = 100)
    OR (name = 'Enterprise' AND price = 3000000.00 AND duration_days = 90 AND job_post_limit = 45 AND cv_view_limit = 300)
  );

-- Bước 2: Thêm gói Basic mới (nếu chưa có bản active đúng cấu hình)
INSERT INTO packages (
    name, price, duration_days, job_post_limit, cv_view_limit,
    included_tokens, can_highlight_jobs, can_prioritize_jobs,
    can_search_candidates, can_direct_contact, is_top_employer, is_active
)
SELECT
    'Basic', 500000.00, 30, 5, 20,
    0, 0, 0,
    1, 1, 0, 1
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM packages
    WHERE name = 'Basic' AND price = 500000.00 AND duration_days = 30
      AND job_post_limit = 5 AND cv_view_limit = 20 AND is_active = 1
);

-- Bước 3: Thêm gói Pro mới (nếu chưa có bản active đúng cấu hình)
INSERT INTO packages (
    name, price, duration_days, job_post_limit, cv_view_limit,
    included_tokens, can_highlight_jobs, can_prioritize_jobs,
    can_search_candidates, can_direct_contact, is_top_employer, is_active
)
SELECT
    'Pro', 1200000.00, 30, 15, 100,
    0, 1, 1,
    1, 1, 0, 1
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM packages
    WHERE name = 'Pro' AND price = 1200000.00 AND duration_days = 30
      AND job_post_limit = 15 AND cv_view_limit = 100 AND is_active = 1
);

-- Bước 4: Thêm gói Enterprise mới (nếu chưa có bản active đúng cấu hình)
INSERT INTO packages (
    name, price, duration_days, job_post_limit, cv_view_limit,
    included_tokens, can_highlight_jobs, can_prioritize_jobs,
    can_search_candidates, can_direct_contact, is_top_employer, is_active
)
SELECT
    'Enterprise', 3000000.00, 90, 45, 300,
    0, 1, 1,
    1, 1, 1, 1
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM packages
    WHERE name = 'Enterprise' AND price = 3000000.00 AND duration_days = 90
      AND job_post_limit = 45 AND cv_view_limit = 300 AND is_active = 1
);

COMMIT;
