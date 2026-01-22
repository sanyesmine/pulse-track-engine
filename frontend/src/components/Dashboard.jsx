import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Activity, Users, MousePointer, TrendingUp, Clock } from "lucide-react";

const API_URL = "http://localhost:4000";

const Dashboard = () => {
  const [overview, setOverview] = useState(null);
  const [events, setEvents] = useState([]);
  const [timeSeries, setTimeSeries] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);
  const [funnel, setFunnel] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState("overview");
  const [insights, setInsights] = useState(null);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [insightsError, setInsightsError] = useState(null);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); 
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [overviewRes, eventsRes, timeSeriesRes, sessionsRes, funnelRes] =
        await Promise.all([
          fetch(`${API_URL}/api/analytics/overview`),
          fetch(`${API_URL}/api/events?limit=20`),
          fetch(`${API_URL}/api/analytics/timeseries?days=7`),
          fetch(`${API_URL}/api/analytics/sessions/active`),
          fetch(`${API_URL}/api/analytics/funnel`),
        ]);

      setOverview(await overviewRes.json());
      setEvents(await eventsRes.json());
      setTimeSeries(await timeSeriesRes.json());
      setActiveSessions(await sessionsRes.json());
      setFunnel(await funnelRes.json());
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch data:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-white text-2xl">Loading Analytics...</div>
      </div>
    );
  }

  const COLORS = ["#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981"];
  const fetchInsights = async () => {
    setInsightsLoading(true);
    setInsightsError(null);

    try {
      const res = await fetch(`${API_URL}/api/analytics/insights`);
      const data = await res.json();
      setInsights(data.insights);
    } catch (err) {
      setInsightsError("Failed to load AI insights");
    } finally {
      setInsightsLoading(false);
    }
  };
  const transformedTimeSeries = timeSeries.reduce((acc, item) => {
    const date = new Date(item.date).toLocaleDateString();
    const existing = acc.find((d) => d.date === date);
    if (existing) {
      existing[item.event_type] = parseInt(item.count);
    } else {
      acc.push({ date, [item.event_type]: parseInt(item.count) });
    }
    return acc;
  }, []);

  const funnelSteps = ["page_view", "scroll_depth", "form_submit"];
  const funnelDataOrdered = funnelSteps.map((step) => {
    const stepData = funnel.steps.find((s) => s.step === step);
    return {
      step: step.replace(/_/g, " "),
      users: stepData?.users || 0,
    };
  });

  const totalLeads =
    funnel.steps.find((s) => s.step === "form_submit")?.users || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">
          Pulse Analytics Dashboard
        </h1>
        <p className="text-slate-400">Real-time tracking and insights</p>
      </div>

      <div className="flex gap-4 mb-6">
        {["overview", "events", "sessions", "insights"].map((tab) => (
          <button
            key={tab}
            onClick={() => setSelectedTab(tab)}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              selectedTab === tab
                ? "bg-blue-600 text-white"
                : "bg-slate-800 text-slate-400 hover:bg-slate-700"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {selectedTab === "overview" && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              icon={<Activity className="w-6 h-6" />}
              title="Total Events"
              value={overview?.totalEvents || 0}
              color="blue"
            />
            <StatCard
              icon={<Users className="w-6 h-6" />}
              title="Unique Visitors"
              value={overview?.uniqueVisitors || 0}
              color="purple"
            />
            <StatCard
              icon={<MousePointer className="w-6 h-6" />}
              title="Sessions"
              value={overview?.uniqueSessions || 0}
              color="pink"
            />
            <StatCard
              icon={<TrendingUp className="w-6 h-6" />}
              title="Avg Events/Session"
              value={
                overview?.uniqueSessions
                  ? Math.round(overview.totalEvents / overview.uniqueSessions)
                  : 0
              }
              color="green"
            />
            <StatCard
              icon={<Users className="w-6 h-6" />}
              title="Total Leads"
              value={totalLeads}
              color="green"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-slate-800 rounded-xl p-6 shadow-xl">
              <h3 className="text-xl font-semibold text-white mb-4">
                Events by Type
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={overview?.eventsByType || []}
                    dataKey="count"
                    nameKey="event_type"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label
                  >
                    {(overview?.eventsByType || []).map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-slate-800 rounded-xl p-6 shadow-xl">
              <h3 className="text-xl font-semibold text-white mb-4">
                Funnel Overview
              </h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart
                  layout="vertical"
                  data={funnelDataOrdered}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis type="number" stroke="#9ca3af" />
                  <YAxis dataKey="step" type="category" stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "none",
                    }}
                  />
                  <Bar dataKey="users" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-slate-800 rounded-xl p-6 shadow-xl mb-8">
            <h3 className="text-xl font-semibold text-white mb-4">
              Top Traffic Sources
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={overview?.topSources || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="source" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "none" }}
                />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-slate-800 rounded-xl p-6 shadow-xl mb-8">
            <h3 className="text-xl font-semibold text-white mb-4">
              Activity Over Time (Last 7 Days)
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={transformedTimeSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "none" }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="page_view"
                  stroke="#3b82f6"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="scroll_depth"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="cta_click"
                  stroke="#ec4899"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="form_submit"
                  stroke="#10b981"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="time_on_page"
                  stroke="#f59e0b"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="external_link_click"
                  stroke="#ef4444"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      {selectedTab === "events" && (
        <div className="bg-slate-800 rounded-xl p-6 shadow-xl">
          <h3 className="text-xl font-semibold text-white mb-4">
            Recent Events
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="pb-3 text-slate-400 font-medium">Type</th>
                  <th className="pb-3 text-slate-400 font-medium">Page URL</th>
                  <th className="pb-3 text-slate-400 font-medium">Source</th>
                  <th className="pb-3 text-slate-400 font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-slate-700 hover:bg-slate-700/50"
                  >
                    <td className="py-3">
                      <EventTypeBadge type={event.event_type} />
                    </td>
                    <td className="py-3 text-slate-300 text-sm max-w-xs truncate">
                      {event.page_url}
                    </td>
                    <td className="py-3 text-slate-300">
                      {event.source || "direct"}
                    </td>
                    <td className="py-3 text-slate-400 text-sm">
                      {new Date(event.occurred_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedTab === "sessions" && (
        <div className="bg-slate-800 rounded-xl p-6 shadow-xl">
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5" /> Active Sessions (Last Hour)
          </h3>
          <div className="space-y-4">
            {activeSessions.length === 0 ? (
              <p className="text-slate-400">
                No active sessions in the last hour
              </p>
            ) : (
              activeSessions.map((session, idx) => (
                <div key={idx} className="bg-slate-700/50 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-white font-medium">
                        Session {session.session_id.slice(0, 8)}...
                      </p>
                      <p className="text-slate-400 text-sm">
                        User: {session.anonymous_id.slice(0, 8)}...
                      </p>
                    </div>
                    <span className="bg-green-600 text-white text-xs px-2 py-1 rounded">
                      {session.event_count} events
                    </span>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {session.event_types.map((type, i) => (
                      <EventTypeBadge key={i} type={type} small />
                    ))}
                  </div>
                  <p className="text-slate-400 text-xs mt-2">
                    Started: {new Date(session.started_at).toLocaleTimeString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
      {selectedTab === "insights" && (
        <div className="bg-slate-800 rounded-xl p-6 shadow-xl max-w-4xl">
          <h3 className="text-2xl font-semibold text-white mb-4">
            🤖 AI Insights
          </h3>

          <p className="text-slate-400 mb-6">
            Generate AI-powered insights based on funnel and user behavior.
          </p>

          <button
            onClick={fetchInsights}
            disabled={insightsLoading}
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              insightsLoading
                ? "bg-slate-600 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            } text-white`}
          >
            {insightsLoading ? "Generating insights..." : "Generate Insights"}
          </button>

          {insightsError && (
            <p className="text-red-400 mt-4">{insightsError}</p>
          )}

          {insights && (
            <div className="mt-6 bg-slate-900 rounded-lg p-5 border border-slate-700">
              <p className="text-xs text-slate-400 mb-2">
                Source: {insights?.source}
              </p>

              <pre className="text-slate-200 whitespace-pre-wrap leading-relaxed">
                {insights.content}
              </pre>

              {insights.note && (
                <p className="text-yellow-400 text-sm mt-3">
                  ⚠ {insights.note}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon, title, value, color }) => {
  const colors = {
    blue: "from-blue-600 to-blue-700",
    purple: "from-purple-600 to-purple-700",
    pink: "from-pink-600 to-pink-700",
    green: "from-green-600 to-green-700",
  };

  return (
    <div
      className={`bg-gradient-to-br ${colors[color]} rounded-xl p-6 shadow-xl`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="bg-white/20 rounded-lg p-3">{icon}</div>
      </div>
      <p className="text-white/80 text-sm mb-1">{title}</p>
      <p className="text-white text-3xl font-bold">{value.toLocaleString()}</p>
    </div>
  );
};

const EventTypeBadge = ({ type, small = false }) => {
  const colors = {
    page_view: "bg-blue-600",
    scroll_depth: "bg-purple-600",
    click: "bg-pink-600",
    form_submit: "bg-green-600",
    time_on_page: "bg-orange-600",
    external_link_click: "bg-yellow-600",
  };

  return (
    <span
      className={`${colors[type] || "bg-gray-600"} text-white ${
        small ? "text-xs px-2 py-0.5" : "text-sm px-3 py-1"
      } rounded-full font-medium`}
    >
      {type.replace(/_/g, " ")}
    </span>
  );
};

export default Dashboard;
