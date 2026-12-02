import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { PlusCircle } from '../../components/Icon';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { employerService } from '../../services/employerService';
import { getErrorMessage } from '../../services/apiClient';
import { usePagedList } from '../../hooks/usePagedList';
import { JOB_STATUS, toOptions } from '../../utils/statusLabels';
import { formatDate } from '../../utils/formatDate';
import { formatSalaryRange } from '../../utils/formatSalary';
import '../../components/common/Modal.css';

const EDITABLE = ['DRAFT', 'PENDING_REVIEW', 'OPEN', 'REJECTED'];

export const EmployerJobs = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [busyId, setBusyId] = useState(null);
  const { rows, loading, error, keyword, setKeyword, reload, pagination } =
    usePagedList(employerService.getJobs, { status });

  const run = async (job, confirmText, action, successText) => {
    if (!window.confirm(confirmText)) return;
    setBusyId(job.id);
    try {
      await action(job.id);
      toast.success(successText);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const columns = [
    {
      header: 'Tên công việc',
      width: '28%',
      render: (row) => (
        <>
          <div style={{ fontWeight: 600, color: '#17202E' }}>{row.title}</div>
          {row.status === 'REJECTED' && row.rejectionReason && (
            <div style={{ color: '#B42318', fontSize: '13px', marginTop: '3px' }}>
              Lý do từ chối: {row.rejectionReason}
            </div>
          )}
        </>
      ),
    },
    {
      header: 'Ứng viên',
      width: '9%',
      render: (row) => (
        <button
          type="button"
          className="btn btn-outline mgmt-btn tabular-nums"
          style={{ minWidth: '36px', height: '30px', padding: '0 8px', fontWeight: 600, fontSize: '13px' }}
          title="Xem hồ sơ ứng tuyển của tin này"
          onClick={() => navigate(`/employer/applications?jobId=${row.id}`)}
        >
          {row.applicationCount}
        </button>
      ),
    },
    {
      header: 'Mức lương',
      width: '14%',
      render: (row) => (
        <span className="tabular-nums" style={{ fontWeight: 500, color: '#17202E' }}>
          {formatSalaryRange(row.salaryMin, row.salaryMax)}
        </span>
      ),
    },
    {
      header: 'Trạng thái',
      width: '12%',
      render: (row) => <StatusBadge status={JOB_STATUS[row.status]?.label} />,
    },
    {
      header: 'Hạn nộp',
      width: '12%',
      render: (row) => (
        <span className="tabular-nums" style={{ color: '#556070', fontSize: '13.5px' }}>
          {formatDate(row.deadline)}
        </span>
      ),
    },
    {
      header: 'Thao tác',
      width: '25%',
      render: (row) => (
        <div className="mgmt-actions">
          {EDITABLE.includes(row.status) && (
            <button
              type="button"
              className="btn btn-outline mgmt-btn"
              disabled={busyId === row.id}
              onClick={() => navigate(`/employer/jobs/${row.id}/edit`)}
            >
              Sửa
            </button>
          )}
          {row.status !== 'CLOSED' && (
            <button
              type="button"
              className="btn btn-outline mgmt-btn"
              disabled={busyId === row.id}
              onClick={() =>
                run(
                  row,
                  `Đóng tin "${row.title}"? Ứng viên sẽ không thể ứng tuyển nữa.`,
                  employerService.closeJob,
                  'Đã đóng tin tuyển dụng'
                )
              }
            >
              Đóng tin
            </button>
          )}
          {row.applicationCount === 0 && (
            <button
              type="button"
              className="btn btn-danger mgmt-btn mgmt-btn-danger"
              disabled={busyId === row.id}
              onClick={() =>
                run(
                  row,
                  `Xóa vĩnh viễn tin "${row.title}"?`,
                  employerService.deleteJob,
                  'Đã xóa tin tuyển dụng'
                )
              }
            >
              Xóa
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Tin tuyển dụng của tôi</h1>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate('/employer/jobs/create')}
        >
          <PlusCircle size={18} />
          <span>Đăng tin mới</span>
        </button>
      </div>

      {error && <div className="mgmt-error">{error}</div>}

      <DataTable
        columns={columns}
        data={rows}
        loading={loading}
        pagination={pagination}
        searchValue={keyword}
        onSearchChange={setKeyword}
        placeholder="Tìm kiếm tin tuyển dụng của bạn..."
        emptyText="Bạn chưa có tin tuyển dụng nào"
        filters={
          <select
            className="mgmt-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">Tất cả trạng thái</option>
            {toOptions(JOB_STATUS).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        }
      />
    </>
  );
};
