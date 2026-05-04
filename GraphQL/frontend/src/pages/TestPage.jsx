import { useState, useRef } from 'react';
import apolloClient from '../config/apolloClient';
import apiClient from '../config/axiosClient';
import { GET_MEETINGS } from '../graphql/meetings';
import { tokenStorage } from '../utils/tokenStorage';
import { motion } from 'framer-motion';
import {
  Database, Zap, ShieldAlert, RotateCcw, Play, CheckCircle2, XCircle,
  Terminal, ArrowRight, Clock, Layers, HardDrive, Wifi, WifiOff
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function TestPage() {
  const [logs, setLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('interception');
  const navigate = useNavigate();
  const startTimeRef = useRef(0);

  const addLog = (message, type = 'info') => {
    const elapsed = startTimeRef.current ? `${Date.now() - startTimeRef.current}ms` : '0ms';
    setLogs((prev) => [
      { id: Date.now() + Math.random(), message, type, time: new Date().toLocaleTimeString(), elapsed },
      ...prev,
    ]);
  };

  const clearLogs = () => setLogs([]);

  // ═══════════════════════════════════════════
  // SECTION 1: INTERCEPTION MECHANISM
  // ═══════════════════════════════════════════

  // Case 1A: Apollo authLink tự động gắn token
  const testApolloAuthLink = async () => {
    clearLogs();
    startTimeRef.current = Date.now();
    addLog('━━━ TEST: Apollo authLink tự động gắn Token ━━━', 'warning');
    addLog('Apollo sử dụng "setContext" để đánh chặn TRƯỚC khi gửi request.', 'info');
    addLog(`Token hiện tại: ${tokenStorage.getAccessToken()?.slice(0, 30)}...`, 'info');

    try {
      const { data } = await apolloClient.query({
        query: GET_MEETINGS,
        fetchPolicy: 'network-only',
      });
      addLog('✅ authLink đã tự động đính kèm Token vào Header.', 'success');
      addLog(`Server chấp nhận → Trả về ${data.getAllMeetings.length} cuộc họp.`, 'success');
      addLog('→ Bạn KHÔNG cần viết thêm bất kỳ dòng code nào để gắn Token.', 'success');
    } catch (err) {
      addLog(`Lỗi: ${err.message}`, 'error');
    }
  };

  // Case 1B: Axios Interceptor tự động gắn token
  const testAxiosInterceptor = async () => {
    clearLogs();
    startTimeRef.current = Date.now();
    addLog('━━━ TEST: Axios Request Interceptor tự động gắn Token ━━━', 'warning');
    addLog('Axios sử dụng "interceptors.request.use" để đánh chặn.', 'info');
    addLog(`Token hiện tại: ${tokenStorage.getAccessToken()?.slice(0, 30)}...`, 'info');

    try {
      const response = await apiClient.post('/', {
        query: `query { getAllMeetings { id title } }`,
      });

      if (response.data.errors) {
        addLog(`Lỗi GraphQL: ${response.data.errors[0].message}`, 'error');
      } else {
        addLog('✅ Interceptor đã tự động đính kèm Token vào Header.', 'success');
        addLog(`Server chấp nhận → Trả về ${response.data.data.getAllMeetings.length} cuộc họp.`, 'success');
      }
    } catch (err) {
      addLog(`Lỗi: ${err.message}`, 'error');
    }
  };

  // Case 1C: Apollo errorLink — nhìn sâu vào GraphQL errors
  const testApolloErrorLink = async () => {
    clearLogs();
    startTimeRef.current = Date.now();
    addLog('━━━ TEST: Apollo errorLink — Nhận diện lỗi GraphQL ━━━', 'warning');
    addLog('Làm hỏng token...', 'info');
    localStorage.setItem('signify_access_token', 'fake_token_apollo_error');

    addLog('Apollo gửi request với token giả...', 'info');
    addLog('Backend trả về HTTP 200 nhưng chứa { errors: [{ code: "UNAUTHENTICATED" }] }', 'info');

    try {
      const { data } = await apolloClient.query({
        query: GET_MEETINGS,
        fetchPolicy: 'network-only',
      });
      addLog('✅ errorLink PHÁT HIỆN lỗi UNAUTHENTICATED bên trong JSON (dù HTTP = 200)', 'success');
      addLog('✅ errorLink tự động gọi refreshToken → Lấy token mới → Retry request', 'success');
      addLog(`Kết quả: Vẫn nhận được ${data.getAllMeetings.length} cuộc họp!`, 'success');
    } catch (err) {
      addLog(`Thất bại hoàn toàn: ${err.message}`, 'error');
      addLog('→ Có thể Refresh Token cũng đã hết hạn.', 'error');
    }
  };

  // Case 1D: Axios — KHÔNG nhận diện được lỗi GraphQL 200
  const testAxiosGraphQLBlind = async () => {
    clearLogs();
    startTimeRef.current = Date.now();
    addLog('━━━ TEST: Axios — Điểm mù với lỗi GraphQL ━━━', 'warning');
    addLog('Làm hỏng token...', 'info');
    localStorage.setItem('signify_access_token', 'fake_token_axios_blind');

    addLog('Axios gửi request với token giả...', 'info');
    addLog('Backend trả về HTTP 200 (Axios coi là thành công!) nhưng chứa lỗi Auth trong JSON.', 'info');

    try {
      const response = await apiClient.post('/', {
        query: `query { getAllMeetings { id title } }`,
      });

      // Axios thấy HTTP 200 → Không kích hoạt Response Interceptor lỗi
      if (response.data.errors) {
        const code = response.data.errors[0]?.extensions?.code;
        addLog(`⚠️ HTTP Status = 200, nhưng bên trong có lỗi: "${response.data.errors[0].message}"`, 'error');
        addLog(`⚠️ Error code = "${code}"`, 'error');
        addLog('❌ Axios KHÔNG tự động refresh vì nó chỉ kiểm tra HTTP Status (401).', 'error');
        addLog('→ Đây là HẠN CHẾ lớn nhất của Axios khi dùng với GraphQL.', 'error');
        addLog('→ Giải pháp: Phải viết thêm logic kiểm tra response.data.errors thủ công.', 'info');

        // Khôi phục token
        addLog('Đang khôi phục lại token hợp lệ...', 'info');
        try {
          const refreshToken = tokenStorage.getRefreshToken();
          const { data } = await apiClient.post('http://localhost:4000/', {
            query: `mutation RefreshToken($token: String!) { refreshToken(token: $token) { accessToken refreshToken } }`,
            variables: { token: refreshToken },
          });
          if (data.data?.refreshToken) {
            tokenStorage.setTokens(data.data.refreshToken.accessToken, data.data.refreshToken.refreshToken);
            addLog('✅ Đã khôi phục token thủ công.', 'success');
          }
        } catch { /* ignore */ }
      } else {
        addLog('Nhận được dữ liệu thành công.', 'success');
      }
    } catch (err) {
      addLog(`Lỗi: ${err.message}`, 'error');
    }
  };

  // ═══════════════════════════════════════════
  // SECTION 2: QUEUEING MECHANISM
  // ═══════════════════════════════════════════

  // Case 2A: Apollo — 5 request đồng thời, chỉ 1 refresh
  const testApolloQueueing = async () => {
    clearLogs();
    startTimeRef.current = Date.now();
    addLog('━━━ TEST: Apollo Queueing — 5 requests đồng thời ━━━', 'warning');
    addLog('Làm hỏng token và gửi 5 yêu cầu CÙNG LÚC...', 'info');
    localStorage.setItem('signify_access_token', 'broken_for_queue_test');

    const requests = Array.from({ length: 5 }, (_, i) => {
      addLog(`📤 Gửi request #${i + 1}...`, 'info');
      return apolloClient.query({
        query: GET_MEETINGS,
        fetchPolicy: 'network-only',
      }).then((res) => {
        addLog(`📥 Request #${i + 1} → Thành công (${res.data.getAllMeetings.length} items)`, 'success');
        return res;
      }).catch((err) => {
        addLog(`📥 Request #${i + 1} → Thất bại: ${err.message}`, 'error');
        throw err;
      });
    });

    try {
      await Promise.allSettled(requests);
      addLog('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
      addLog('📊 KẾT QUẢ: Mở Network Tab (F12) để xác nhận:', 'success');
      addLog('   → Chỉ có DUY NHẤT 1 request refreshToken được gửi đi.', 'success');
      addLog('   → 4 request còn lại nằm trong pendingRequests[], chờ token mới.', 'success');
      addLog('   → Sau khi có token, cả 5 request tự động retry thành công.', 'success');
    } catch (err) {
      addLog(`Lỗi tổng: ${err.message}`, 'error');
    }
  };

  // Case 2B: Axios — 5 request đồng thời, chỉ 1 refresh
  const testAxiosQueueing = async () => {
    clearLogs();
    startTimeRef.current = Date.now();
    addLog('━━━ TEST: Axios Queueing — 5 requests đồng thời ━━━', 'warning');
    addLog('Làm hỏng token và gửi 5 yêu cầu CÙNG LÚC qua Axios...', 'info');
    localStorage.setItem('signify_access_token', 'broken_for_axios_queue');

    const requests = Array.from({ length: 5 }, (_, i) => {
      addLog(`📤 Gửi Axios request #${i + 1}...`, 'info');
      return apiClient.post('/', {
        query: `query { getAllMeetings { id title } }`,
      }).then((res) => {
        if (res.data.errors) {
          addLog(`📥 Axios #${i + 1} → GraphQL Error (không tự retry)`, 'error');
        } else {
          addLog(`📥 Axios #${i + 1} → Thành công!`, 'success');
        }
        return res;
      }).catch((err) => {
        addLog(`📥 Axios #${i + 1} → Thất bại: ${err.message}`, 'error');
        throw err;
      });
    });

    try {
      await Promise.allSettled(requests);
      addLog('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
      addLog('📊 KẾT QUẢ:', 'info');
      addLog('   → Axios Interceptor chỉ bắt được lỗi HTTP 401.', 'info');
      addLog('   → Với GraphQL trả về 200 + errors, Axios KHÔNG tự refresh.', 'error');
      addLog('   → Với REST API trả 401, Axios dùng failedQueue + Promise rất hiệu quả.', 'success');
    } catch (err) {
      addLog(`Lỗi tổng: ${err.message}`, 'error');
    }
  };

  // ═══════════════════════════════════════════
  // SECTION 3: CACHING & STATE
  // ═══════════════════════════════════════════

  // Case 3A: Apollo cache — gọi 2 lần, lần 2 = 0ms
  const testApolloCache = async () => {
    clearLogs();
    startTimeRef.current = Date.now();
    addLog('━━━ TEST: Apollo InMemoryCache ━━━', 'warning');

    // Lần 1: network
    addLog('🌐 Lần 1: Gọi getAllMeetings (fetchPolicy: "cache-first")...', 'info');
    const t1 = performance.now();
    try {
      const { data } = await apolloClient.query({
        query: GET_MEETINGS,
        fetchPolicy: 'network-only', // Force network lần đầu
      });
      const d1 = Math.round(performance.now() - t1);
      addLog(`✅ Lần 1 hoàn thành: ${data.getAllMeetings.length} items — Tốn ${d1}ms (Từ Server)`, 'success');

      // Lần 2: cache
      addLog('💾 Lần 2: Gọi LẠI cùng query (fetchPolicy: "cache-first")...', 'info');
      const t2 = performance.now();
      const { data: data2 } = await apolloClient.query({
        query: GET_MEETINGS,
        fetchPolicy: 'cache-first', // Lấy từ cache nếu có
      });
      const d2 = Math.round(performance.now() - t2);
      addLog(`⚡ Lần 2 hoàn thành: ${data2.getAllMeetings.length} items — Tốn ${d2}ms (Từ Cache)`, 'success');

      addLog('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
      addLog(`📊 SO SÁNH: Lần 1 = ${d1}ms vs Lần 2 = ${d2}ms`, 'success');
      addLog(`🚀 Cache nhanh hơn ${d1 > 0 ? Math.round(d1 / Math.max(d2, 1)) : '∞'}x lần!`, 'success');
      addLog('→ Apollo lưu kết quả vào InMemoryCache. Lần 2 trả về NGAY LẬP TỨC.', 'success');
    } catch (err) {
      addLog(`Lỗi: ${err.message}`, 'error');
    }
  };

  // Case 3B: Axios — gọi 2 lần, cả 2 đều mất thời gian
  const testAxiosNoCache = async () => {
    clearLogs();
    startTimeRef.current = Date.now();
    addLog('━━━ TEST: Axios — Không có Cache ━━━', 'warning');

    try {
      addLog('🌐 Lần 1: Gọi getAllMeetings qua Axios...', 'info');
      const t1 = performance.now();
      const res1 = await apiClient.post('/', {
        query: `query { getAllMeetings { id title date time status } }`,
      });
      const d1 = Math.round(performance.now() - t1);

      if (res1.data.errors) {
        addLog(`Lỗi: ${res1.data.errors[0].message}`, 'error');
        return;
      }
      addLog(`✅ Lần 1 hoàn thành: ${res1.data.data.getAllMeetings.length} items — Tốn ${d1}ms`, 'success');

      addLog('🌐 Lần 2: Gọi LẠI cùng query qua Axios...', 'info');
      const t2 = performance.now();
      const res2 = await apiClient.post('/', {
        query: `query { getAllMeetings { id title date time status } }`,
      });
      const d2 = Math.round(performance.now() - t2);
      addLog(`✅ Lần 2 hoàn thành: ${res2.data.data.getAllMeetings.length} items — Tốn ${d2}ms`, 'success');

      addLog('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
      addLog(`📊 SO SÁNH: Lần 1 = ${d1}ms vs Lần 2 = ${d2}ms`, 'info');
      addLog('❌ Cả 2 lần đều mất thời gian tương đương vì Axios KHÔNG có Cache.', 'error');
      addLog('→ Mỗi lần gọi = 1 lần gửi HTTP request thật đến Server.', 'error');
      addLog('→ Phù hợp cho dữ liệu cần luôn mới: số dư, OTP, trạng thái realtime.', 'info');
    } catch (err) {
      addLog(`Lỗi: ${err.message}`, 'error');
    }
  };

  // ═══════════════════════════════════════════
  // UI
  // ═══════════════════════════════════════════

  const tabs = [
    { id: 'interception', label: '1. Interception', icon: <ShieldAlert size={16} /> },
    { id: 'queueing', label: '2. Queueing', icon: <Layers size={16} /> },
    { id: 'caching', label: '3. Caching', icon: <HardDrive size={16} /> },
  ];

  const renderButtons = () => {
    if (activeTab === 'interception') {
      return (
        <>
          <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 1.5rem 0' }}>
            So sánh cách Apollo (Links) và Axios (Interceptors) đánh chặn và xử lý lỗi Auth.
          </p>
          <div className="test-btn-group">
            <button className="btn-primary" onClick={testApolloAuthLink} style={{ background: '#2563eb' }}>
              <Zap size={16} /> Apollo: authLink gắn Token
            </button>
            <button className="btn-primary" onClick={testAxiosInterceptor} style={{ background: '#7c3aed' }}>
              <Database size={16} /> Axios: Interceptor gắn Token
            </button>
          </div>

          <div style={{ height: '1px', background: 'var(--border)', margin: '1rem 0' }} />
          <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '1rem' }}>
            ⬇ Test khả năng nhận diện lỗi UNAUTHENTICATED khi HTTP vẫn = 200
          </p>

          <div className="test-btn-group">
            <button className="btn-primary" onClick={testApolloErrorLink} style={{ background: '#059669' }}>
              <Wifi size={16} /> Apollo: errorLink (nhận diện lỗi GraphQL)
            </button>
            <button className="btn-primary" onClick={testAxiosGraphQLBlind} style={{ background: '#dc2626' }}>
              <WifiOff size={16} /> Axios: Điểm mù GraphQL 200
            </button>
          </div>
        </>
      );
    }

    if (activeTab === 'queueing') {
      return (
        <>
          <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 1.5rem 0' }}>
            Gửi 5 requests đồng thời khi token đã hỏng. Kiểm tra xem hệ thống có chỉ gọi refreshToken 1 lần duy nhất không.
          </p>
          <div className="test-btn-group">
            <button className="btn-primary" onClick={testApolloQueueing} style={{ background: '#2563eb' }}>
              <Zap size={16} /> Apollo: Observable Queue (5 requests)
            </button>
            <button className="btn-primary" onClick={testAxiosQueueing} style={{ background: '#7c3aed' }}>
              <Database size={16} /> Axios: Promise Queue (5 requests)
            </button>
          </div>
          <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '0.75rem', fontSize: '0.8rem', color: '#92400e' }}>
            💡 Mở F12 → Network tab → Lọc "localhost" để đếm số request refreshToken.
          </div>
        </>
      );
    }

    if (activeTab === 'caching') {
      return (
        <>
          <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 1.5rem 0' }}>
            Gọi cùng 1 query 2 lần liên tiếp. So sánh thời gian response giữa Cache (Apollo) và No-Cache (Axios).
          </p>
          <div className="test-btn-group">
            <button className="btn-primary" onClick={testApolloCache} style={{ background: '#2563eb' }}>
              <Zap size={16} /> Apollo: InMemoryCache (Lần 2 = 0ms)
            </button>
            <button className="btn-primary" onClick={testAxiosNoCache} style={{ background: '#7c3aed' }}>
              <Database size={16} /> Axios: No Cache (Lần 2 vẫn chậm)
            </button>
          </div>
        </>
      );
    }
  };

  return (
    <div className="app-container">
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', margin: 0 }}>
            <span style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Apollo vs Axios
            </span>{' '}
            — Deep Comparison
          </h1>
          <p className="subtitle" style={{ marginBottom: 0 }}>Mô phỏng thực tế 3 khía cạnh quan trọng nhất</p>
        </div>
        <button className="btn-logout" onClick={() => navigate('/')}>
          <ArrowRight size={16} /> Dashboard
        </button>
      </header>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); clearLogs(); }}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              padding: '0.75rem 1.25rem', borderRadius: '0.75rem', border: 'none',
              background: activeTab === tab.id ? 'var(--primary)' : '#f1f5f9',
              color: activeTab === tab.id ? 'white' : '#64748b',
              fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1.5fr' }}>
        {/* Controls */}
        <div className="glass-panel">
          <h3 style={{ marginTop: 0, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Play size={20} color="var(--primary)" />
            Điều khiển
          </h3>
          {renderButtons()}

          <div style={{ marginTop: '1.5rem' }}>
            <button className="btn-logout" onClick={clearLogs} style={{ width: '100%', justifyContent: 'center' }}>
              <RotateCcw size={16} /> Xóa log
            </button>
          </div>
        </div>

        {/* Logs */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', minHeight: '520px' }}>
          <h3 style={{ marginTop: 0, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Terminal size={20} color="var(--text-dim)" />
            Console Output
            <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: '#94a3b8' }}>
              {logs.length} entries
            </span>
          </h3>

          <div style={{
            flex: 1, background: '#0f172a', borderRadius: '1rem', padding: '1.5rem',
            fontFamily: '"Fira Code", "Cascadia Code", monospace', fontSize: '0.85rem',
            overflowY: 'auto', maxHeight: '480px',
          }}>
            {logs.length === 0 && (
              <span style={{ color: '#475569' }}>
                ← Chọn một test case bên trái để bắt đầu...
              </span>
            )}
            {logs.map((log) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                style={{
                  marginBottom: '0.6rem',
                  color: log.type === 'error' ? '#f87171' : log.type === 'success' ? '#4ade80' : log.type === 'warning' ? '#fbbf24' : '#cbd5e1',
                  display: 'flex', gap: '0.5rem', lineHeight: '1.5',
                }}
              >
                <span style={{ color: '#334155', flexShrink: 0, fontSize: '0.75rem', minWidth: '75px' }}>
                  [{log.time}]
                </span>
                <span style={{ flexShrink: 0 }}>
                  {log.type === 'success' ? <CheckCircle2 size={13} /> : log.type === 'error' ? <XCircle size={13} /> : log.type === 'warning' ? '⚡' : '›'}
                </span>
                <span style={{ wordBreak: 'break-word' }}>{log.message}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TestPage;
