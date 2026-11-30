import './DataTable.css';
import { Search } from './Icon';

/**
 * Bảng dữ liệu dùng chung JobViet.
 * - Tuân thủ quy chuẩn thiết kế: Tìm kiếm & bộ lọc cùng hàng (40px, gap 12px, padding 16px).
 * - Ô bảng padding 12px 16px, dòng cao tối thiểu 56px, header nền #F6F7F9.
 * - Cột thao tác canh phải, nút cách nhau 8px.
 * - Số và lương dùng tabular-nums.
 * - Phân trang có padding và trạng thái disabled rõ ràng.
 */
export const DataTable = ({
  columns,
  data,
  onRowClick,
  searchable = true,
  placeholder = "Tìm kiếm...",
  searchValue,
  onSearchChange,
  filters,
  loading = false,
  pagination,
  emptyText = 'Không có dữ liệu',
}) => {
  const from = pagination ? (pagination.totalElements === 0 ? 0 : pagination.page * pagination.size + 1) : 1;
  const to = pagination ? pagination.page * pagination.size + data.length : data.length;
  const total = pagination ? pagination.totalElements : data.length;

  return (
    <div className="data-table-container">
      {(searchable || filters) && (
        <div className="data-table-toolbar">
          {searchable && (
            <div className="data-table-search">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                placeholder={placeholder}
                value={searchValue}
                onChange={onSearchChange ? (e) => onSearchChange(e.target.value) : undefined}
              />
            </div>
          )}
          {filters && <div className="data-table-actions">{filters}</div>}
        </div>
      )}

      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col, index) => {
                const isRight = col.align === 'right' || col.header === 'Thao tác';
                return (
                  <th
                    key={index}
                    style={{ width: col.width }}
                    className={isRight ? 'text-right' : ''}
                  >
                    {col.header}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="text-center empty-state">
                  Đang tải dữ liệu...
                </td>
              </tr>
            ) : data.length > 0 ? (
              data.map((row, rowIndex) => (
                <tr
                  key={row.id ?? rowIndex}
                  onClick={() => onRowClick && onRowClick(row)}
                  className={onRowClick ? 'clickable-row' : ''}
                >
                  {columns.map((col, colIndex) => {
                    const isRight = col.align === 'right' || col.header === 'Thao tác';
                    return (
                      <td
                        key={colIndex}
                        className={isRight ? 'text-right' : ''}
                      >
                        {col.render ? col.render(row) : row[col.accessor]}
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="text-center empty-state">
                  {emptyText}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="data-table-pagination">
        <span className="tabular-nums">
          Hiển thị {from} - {to} trong {total} kết quả
        </span>
        <div className="pagination-controls">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={!pagination || pagination.page <= 0 || loading}
            onClick={() => pagination.onPageChange(pagination.page - 1)}
          >
            Trang trước
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={!pagination || pagination.page + 1 >= pagination.totalPages || loading}
            onClick={() => pagination.onPageChange(pagination.page + 1)}
          >
            Trang sau
          </button>
        </div>
      </div>
    </div>
  );
};
