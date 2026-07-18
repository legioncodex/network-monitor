import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const fetchEvents = async () => {
    try {
      const response = await fetch("http://10.187.82.137:3000/events");
      const data = await response.json();
      setEvents(data);
    } catch (err) {
      console.error("Failed to fetch events:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
    const interval = setInterval(fetchEvents, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredEvents = events.filter((event) => {
    const matchesType = typeFilter === "all" || event.eventType === typeFilter;

    const term = searchTerm.toLowerCase();
    const matchesSearch =
      term === "" ||
      event.srcIp?.toLowerCase().includes(term) ||
      event.destIp?.toLowerCase().includes(term) ||
      event.dnsQuery?.toLowerCase().includes(term) ||
      event.alertSignature?.toLowerCase().includes(term);

    return matchesType && matchesSearch;
  });

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>Network Monitor</h1>
      <p>
        {filteredEvents.length} of {events.length} events shown (auto-refreshing
        every 5s)
      </p>

      <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
        <input
          type="text"
          placeholder="Search by IP or domain..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ padding: "0.5rem", flex: 1 }}
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          style={{ padding: "0.5rem" }}
        >
          <option value="all">All types</option>
          <option value="dns">DNS only</option>
          <option value="alert">Alerts only</option>
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            tableLayout: "fixed",
          }}
        >
          <colgroup>
            <col style={{ width: "8%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "28%" }} />
            <col style={{ width: "22%" }} />
            <col style={{ width: "6%" }} />
            <col style={{ width: "8%" }} />
          </colgroup>
          <thead>
            <tr style={{ borderBottom: "2px solid #333", textAlign: "left" }}>
              <th style={{ padding: "0.5rem" }}>Type</th>
              <th style={{ padding: "0.5rem" }}>Source IP</th>
              <th style={{ padding: "0.5rem" }}>Dest IP</th>
              <th style={{ padding: "0.5rem" }}>DNS Query</th>
              <th style={{ padding: "0.5rem" }}>Resolved IP(s)</th>
              <th style={{ padding: "0.5rem" }}>Alert</th>
              <th style={{ padding: "0.5rem" }}>Time</th>
            </tr>
          </thead>
          <tbody>
            {filteredEvents.map((event) => {
              const resolvedList = event.resolvedIps
                ? event.resolvedIps.split(", ")
                : [];
              const resolvedDisplay =
                resolvedList.length > 2
                  ? `${resolvedList.slice(0, 2).join(", ")} +${resolvedList.length - 2} more`
                  : resolvedList.join(", ") || "-";

              return (
                <tr
                  key={event.id}
                  style={{
                    borderBottom: "1px solid #ddd",
                    verticalAlign: "top",
                    backgroundColor: event.isNewDevice
                      ? "#3a2a00"
                      : "transparent",
                  }}
                >
                  <td style={{ padding: "0.5rem", wordBreak: "break-word" }}>
                    {event.eventType}
                  </td>
                  <td style={{ padding: "0.5rem", wordBreak: "break-word" }}>
                    {event.srcIp}
                    {event.isNewDevice && (
                      <span
                        style={{
                          marginLeft: "0.5rem",
                          padding: "0.1rem 0.4rem",
                          fontSize: "0.7rem",
                          backgroundColor: "#f59e0b",
                          color: "#000",
                          borderRadius: "4px",
                        }}
                      >
                        NEW
                      </span>
                    )}
                  </td>
                  <td style={{ padding: "0.5rem", wordBreak: "break-word" }}>
                    {event.destIp}
                  </td>
                  <td style={{ padding: "0.5rem", wordBreak: "break-word" }}>
                    {event.dnsQuery ?? "-"}
                  </td>
                  <td style={{ padding: "0.5rem", wordBreak: "break-word" }}>
                    {resolvedDisplay}
                  </td>
                  <td style={{ padding: "0.5rem", wordBreak: "break-word" }}>
                    {event.alertSignature ?? "-"}
                  </td>
                  <td style={{ padding: "0.5rem", wordBreak: "break-word" }}>
                    {new Date(event.createdAt).toLocaleTimeString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default App;
