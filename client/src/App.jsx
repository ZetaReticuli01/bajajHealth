import { useState } from "react";
import "./App.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001";

/* -------------------- Tree Node Component -------------------- */

function TreeNode({ label, children }) {
  const [isOpen, setIsOpen] = useState(true);

  const hasChildren =
    children && Object.keys(children).length > 0;

  function handleToggle() {
    if (hasChildren) {
      setIsOpen(!isOpen);
    }
  }

  return (
    <div className="tree-node">
      <div className="tree-label" onClick={handleToggle}>
        {hasChildren ? (
          <span className="toggle">
            {isOpen ? "▾" : "▸"}
          </span>
        ) : (
          <span className="leaf">◆</span>
        )}

        <span className="node-name">{label}</span>
      </div>

      {isOpen && hasChildren && (
        <div className="tree-children">
          {Object.entries(children).map((item) => {
            const childLabel = item[0];
            const childChildren = item[1];

            return (
              <TreeNode
                key={childLabel}
                label={childLabel}
                children={childChildren}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

/* -------------------- Hierarchy Card -------------------- */

function HierarchyCard({ hierarchy }) {
  const isCycle = hierarchy.has_cycle === true;

  let treeData = {};

  if (!isCycle) {
    treeData = hierarchy.tree[hierarchy.root];
  }

  return (
    <div
      className={`hcard ${
        isCycle ? "hcard--cycle" : "hcard--tree"
      }`}
    >
      <div className="hcard-header">
        <span className="hcard-root">
          Root: <strong>{hierarchy.root}</strong>
        </span>

        <div className="hcard-badges">
          {isCycle ? (
            <span className="badge badge--cycle">
              ⟳ Cycle
            </span>
          ) : (
            <span className="badge badge--tree">
              depth {hierarchy.depth}
            </span>
          )}
        </div>
      </div>

      {isCycle ? (
        <p className="cycle-note">
          This group contains a cycle, so a tree
          structure cannot be displayed.
        </p>
      ) : (
        <div className="tree-view">
          <TreeNode
            label={hierarchy.root}
            children={treeData || {}}
          />
        </div>
      )}
    </div>
  );
}

/* -------------------- Tag List -------------------- */

function TagList({ items, color }) {
  if (!items || items.length === 0) {
    return <span className="tag-empty">None</span>;
  }

  return (
    <div className="tag-list">
      {items.map((item, index) => {
        return (
          <span
            key={index}
            className={`tag tag--${color}`}
          >
            {item}
          </span>
        );
      })}
    </div>
  );
}

/* -------------------- Main App -------------------- */

export default function App() {
  const [input, setInput] = useState(
    "A->B, A->C, B->D, C->E, E->F, X->Y, Y->Z, Z->X, P->Q, Q->R, G->H, G->H, G->I, hello, 1->2, A->"
  );

  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const rawInput = input.split(/[\n,]+/);

      const cleanedInput = [];

      for (let item of rawInput) {
        const value = item.trim();

        if (value.length > 0) {
          cleanedInput.push(value);
        }
      }

      const response = await fetch(
        `${API_URL}/bfhl`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            data: cleanedInput,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          "Server Error : " + response.status
        );
      }

      const responseData = await response.json();

      setResult(responseData);
    } catch (err) {
      setError(
        err.message || "Unable to connect to API."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      {/* Header */}

      <header className="header">
        <div className="header-inner">
          <div className="header-logo">
            BFHL
          </div>

          <div className="header-title">
            <h1>Tree Hierarchy Analyser</h1>

            <p>
              Chitkara Full Stack Engineering
              Challenge · Round 1
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}

      <main className="main">
        <section className="input-section">
          <label
            className="input-label"
            htmlFor="nodes"
          >
            Node edges

            <span className="input-hint">
              Comma or newline-separated, for
              example A→B, B→C
            </span>
          </label>

          <textarea
            id="nodes"
            className="input-area"
            value={input}
            onChange={(e) =>
              setInput(e.target.value)
            }
            rows={5}
            placeholder="A->B, A->C, B->D ..."
            spellCheck={false}
          />

          <button
            className={`submit-btn ${
              loading
                ? "submit-btn--loading"
                : ""
            }`}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Analysing...
              </>
            ) : (
              "Analyse →"
            )}
          </button>
        </section>

        {/* Error Section */}

        {error && (
          <div className="error-banner">
            <span className="error-icon">
              ⚠
            </span>

            <div>
              <strong>Request Failed</strong>

              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Result Section */}

        {result && (
          <section className="result-section">
            {/* Identity */}

            <div className="identity-strip">
              <div className="id-item">
                <span>User ID</span>
                <strong>
                  {result.user_id}
                </strong>
              </div>

              <div className="id-item">
                <span>Email</span>
                <strong>
                  {result.email_id}
                </strong>
              </div>

              <div className="id-item">
                <span>Roll No.</span>
                <strong>
                  {
                    result.college_roll_number
                  }
                </strong>
              </div>
            </div>

            {/* Summary */}

            <div className="summary-row">
              <div className="summary-card">
                <div className="summary-num">
                  {
                    result.summary
                      .total_trees
                  }
                </div>

                <div className="summary-label">
                  Valid Trees
                </div>
              </div>

              <div className="summary-card summary-card--cycle">
                <div className="summary-num">
                  {
                    result.summary
                      .total_cycles
                  }
                </div>

                <div className="summary-label">
                  Cycles
                </div>
              </div>

              <div className="summary-card summary-card--root">
                <div className="summary-num">
                  {result.summary
                    .largest_tree_root ||
                    "—"}
                </div>

                <div className="summary-label">
                  Deepest Root
                </div>
              </div>
            </div>

            {/* Hierarchies */}

            <h2 className="section-title">
              Hierarchies
            </h2>

            <div className="hcard-grid">
              {result.hierarchies.map(
                (hierarchy) => {
                  return (
                    <HierarchyCard
                      key={hierarchy.root}
                      hierarchy={hierarchy}
                    />
                  );
                }
              )}
            </div>

            {/* Invalid + Duplicate */}

            <div className="meta-row">
              <div className="meta-box">
                <h3>Invalid Entries</h3>

                <TagList
                  items={
                    result.invalid_entries
                  }
                  color="red"
                />
              </div>

              <div className="meta-box">
                <h3>Duplicate Edges</h3>

                <TagList
                  items={
                    result.duplicate_edges
                  }
                  color="amber"
                />
              </div>
            </div>

            {/* Raw JSON */}

            <details className="raw-json">
              <summary>
                Raw JSON Response
              </summary>

              <pre>
                {JSON.stringify(
                  result,
                  null,
                  2
                )}
              </pre>
            </details>
          </section>
        )}
      </main>
    </div>
  );
}