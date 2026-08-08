import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Input, Badge } from "@/components/ui";
import { useProjectStore } from "./store/useProjectStore";
import { useFlowsStore } from "@/features/flows/store/useFlowsStore";
import { exportProjectBundle } from "@/domain/project/exportImport";
import { RenameProjectModal } from "./modals/RenameProjectModal";
import { DeleteProjectDialog } from "./modals/DeleteProjectDialog";
import {
  Layers,
  Search,
  Plus,
  Upload,
  FolderOpen,
  Edit3,
  Copy,
  Download,
  Trash2,
  Code2,
  Database,
  GitFork,
  Calendar,
  Clock,
  MoreVertical,
} from "lucide-react";
import type { FluvityProject } from "@/domain/openapi/types";
import "./ProjectsListPage.css";

type SortOption =
  | "recently_updated"
  | "recently_imported"
  | "name_asc"
  | "name_desc"
  | "most_endpoints";

function formatDisplayDate(dateStr?: string): string {
  if (!dateStr) return "Recently";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function formatRelativeTime(dateStr?: string | number): string {
  if (!dateStr) return "Recently";
  const time =
    typeof dateStr === "number" ? dateStr : new Date(dateStr).getTime();
  if (isNaN(time)) return String(dateStr);

  const diffSec = Math.floor((Date.now() - time) / 1000);
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h ago`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay}d ago`;
}

export function ProjectsListPage() {
  const navigate = useNavigate();

  const projects = useProjectStore((state) => state.projects);
  const recentProjects = useProjectStore((state) => state.recentProjects);
  const setActiveProjectId = useProjectStore(
    (state) => state.setActiveProjectId,
  );
  const updateProject = useProjectStore((state) => state.updateProject);
  const duplicateProject = useProjectStore((state) => state.duplicateProject);
  const removeProject = useProjectStore((state) => state.removeProject);

  const getProjectFlows = useFlowsStore((state) => state.getProjectFlows);
  const duplicateProjectFlows = useFlowsStore(
    (state) => state.duplicateProjectFlows,
  );
  const removeAllProjectFlows = useFlowsStore(
    (state) => state.removeAllProjectFlows,
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("recently_updated");

  const [renameTarget, setRenameTarget] = useState<FluvityProject | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FluvityProject | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const allProjects = useMemo(() => Object.values(projects), [projects]);

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    let list = allProjects.filter((p) => {
      if (!query) return true;
      const matchName = p.name.toLowerCase().includes(query);
      const matchDesc = (p.description || "").toLowerCase().includes(query);
      const matchVer = (p.apiVersion || "").toLowerCase().includes(query);
      return matchName || matchDesc || matchVer;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === "recently_updated") {
        const timeA =
          recentProjects[a.id] ||
          (a.importedAt ? new Date(a.importedAt).getTime() : 0);
        const timeB =
          recentProjects[b.id] ||
          (b.importedAt ? new Date(b.importedAt).getTime() : 0);
        return timeB - timeA;
      }
      if (sortBy === "recently_imported") {
        const timeA = a.importedAt ? new Date(a.importedAt).getTime() : 0;
        const timeB = b.importedAt ? new Date(b.importedAt).getTime() : 0;
        return timeB - timeA;
      }
      if (sortBy === "name_asc") {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === "name_desc") {
        return b.name.localeCompare(a.name);
      }
      if (sortBy === "most_endpoints") {
        const epA = a.endpoints?.length || 0;
        const epB = b.endpoints?.length || 0;
        return epB - epA;
      }
      return 0;
    });

    return list;
  }, [allProjects, searchQuery, sortBy, recentProjects]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as HTMLElement;
      if (!target.closest('.overflowMenuBtn') && !target.closest('.overflowMenu')) {
        setActiveMenuId(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOpenProject = (id: string) => {
    setActiveProjectId(id);
    navigate(`/project/${id}`);
  };

  const handleDuplicate = (p: FluvityProject) => {
    setActiveMenuId(null);
    const newId = duplicateProject(p.id);
    if (newId) {
      duplicateProjectFlows(p.id, newId);
    }
  };

  const handleExport = (p: FluvityProject) => {
    setActiveMenuId(null);
    const flows = getProjectFlows(p.id);
    exportProjectBundle(p, flows);
  };

  const handleClose = () => {
    setRenameTarget(null);
    setDeleteTarget(null);
    setActiveMenuId(null);
  };

  const handleRenameSubmit = (
    name: string,
    version: string,
    description: string,
  ) => {
    if (renameTarget) {
      updateProject(renameTarget.id, {
        name,
        apiVersion: version,
        description,
      });
    }
  };

  const handleDeleteConfirm = () => {
    if (deleteTarget) {
      removeProject(deleteTarget.id);
      removeAllProjectFlows(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="projectsPageContainer">
      {/* Page Header */}
      <div className="projectsHeader">
        <div>
          <div className="projectsEyebrow">Workspace Projects</div>
          <h1 className="projectsTitle">Projects Directory</h1>
          <p className="projectsSubtitle">
            Manage, search, organize, and inspect all imported OpenAPI
            specifications and workflow projects.
          </p>
        </div>

        <div style={{ display: "flex", gap: "12px" }}>
          <Button
            to="/import"
            variant="primary"
            size="md"
            leftIcon={<Upload size={16} />}
          >
            Import OpenAPI
          </Button>
        </div>
      </div>

      {/* Toolbar (Search & Sort) */}
      <div className="projectsToolbar">
        <div style={{ flex: 1, maxWidth: "420px" }}>
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects by name, description, or version..."
            leftIcon={<Search size={16} />}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span
            style={{
              fontSize: "12px",
              fontWeight: 600,
              color: "var(--text-muted)",
            }}
          >
            Sort by:
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="projectsSortSelect"
          >
            <option value="recently_updated">Recently Updated</option>
            <option value="recently_imported">Recently Imported</option>
            <option value="name_asc">Name A–Z</option>
            <option value="name_desc">Name Z–A</option>
            <option value="most_endpoints">Most Endpoints</option>
          </select>
        </div>
      </div>

      {/* Project Cards Grid */}
      {filteredAndSorted.length > 0 ? (
        <div className="projectsGrid">
          {filteredAndSorted.map((p) => {
            const flows = getProjectFlows(p.id);
            const epCount = p.endpoints?.length || 0;
            const schemaCount = p.schemas?.length || 0;
            const flowCount = flows.length;
            const openApiVer = p.openapiVersion || "3.0.0";
            const apiVer = p.apiVersion || "1.0.0";

            const lastUpdatedTime = recentProjects[p.id]
              ? formatRelativeTime(recentProjects[p.id])
              : "Recently";

            return (
              <div key={p.id} className="projectCard">
                {/* Header & Badges */}
                <div className="projectCardHeader">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      overflow: "hidden",
                    }}
                  >
                    <div className="projectCardIcon">
                      <Layers size={18} />
                    </div>
                    <div style={{ overflow: "hidden" }}>
                      <h3
                        className="projectCardTitle"
                        title={p.name}
                        onClick={() => handleOpenProject(p.id)}
                      >
                        {p.name}
                      </h3>
                      <div className="projectCardVersionRow">
                        <Badge variant="outline" size="sm">
                          OpenAPI {openApiVer}
                        </Badge>
                        <Badge variant="accent" size="sm">
                          v{apiVer}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Actions Dropdown */}
                  <div style={{ position: "relative" }}>
                    <button
                      type="button"
                      className="overflowMenuBtn"
                      onClick={() =>
                        setActiveMenuId(activeMenuId === p.id ? null : p.id)
                      }
                      aria-label="Project options"
                    >
                      <MoreVertical size={16} />
                    </button>

                    {activeMenuId === p.id && (
                      <div
                        className="overflowMenu"
                        style={{
                          position: "absolute",
                          top: "100%",
                          right: 0,
                          marginTop: "6px",
                          width: "180px",
                          zIndex: 40,

                          background: "rgba(255, 255, 255, 0.92)",
                          backdropFilter: "blur(12px)",
                          WebkitBackdropFilter: "blur(12px)",

                          border: "1px solid rgba(229, 231, 235, 0.8)",
                          borderRadius: "12px",

                          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.12)",

                          padding: "6px",
                        }}
                      >
                        <button
                          type="button"
                          className="overflowItem"
                          onClick={() => {
                            setActiveMenuId(null);
                            handleOpenProject(p.id);
                          }}
                        >
                          <FolderOpen
                            size={14}
                            style={{ marginRight: "8px" }}
                          />{" "}
                          Open Project
                        </button>

                        <button
                          type="button"
                          className="overflowItem"
                          onClick={() => {
                            setActiveMenuId(null);
                            setRenameTarget(p);
                          }}
                        >
                          <Edit3 size={14} style={{ marginRight: "8px" }} />{" "}
                          Rename
                        </button>

                        <button
                          type="button"
                          className="overflowItem"
                          onClick={() => handleDuplicate(p)}
                        >
                          <Copy size={14} style={{ marginRight: "8px" }} />{" "}
                          Duplicate
                        </button>

                        <button
                          type="button"
                          className="overflowItem"
                          onClick={() => handleExport(p)}
                        >
                          <Download size={14} style={{ marginRight: "8px" }} />{" "}
                          Export Bundle
                        </button>

                        <div
                          style={{
                            height: "1px",
                            backgroundColor: "var(--border-subtle)",
                            margin: "4px 0",
                          }}
                        />

                        <button
                          type="button"
                          className="overflowItem overflowItemDanger"
                          onClick={() => {
                            setActiveMenuId(null);
                            setDeleteTarget(p);
                          }}
                        >
                          <Trash2 size={14} style={{ marginRight: "8px" }} />{" "}
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Description */}
                <p className="projectCardDescription">
                  {p.description ||
                    "No description provided for this OpenAPI specification."}
                </p>

                {/* Metrics Pill Grid */}
                <div className="projectCardMetrics">
                  <div className="projectMetricPill">
                    <Code2 size={14} style={{ color: "var(--accent)" }} />
                    <span>
                      <strong>{epCount}</strong> Endpoints
                    </span>
                  </div>
                  <div className="projectMetricPill">
                    <Database size={14} style={{ color: "var(--accent)" }} />
                    <span>
                      <strong>{schemaCount}</strong> Schemas
                    </span>
                  </div>
                  <div className="projectMetricPill">
                    <GitFork size={14} style={{ color: "var(--accent)" }} />
                    <span>
                      <strong>{flowCount}</strong> Flows
                    </span>
                  </div>
                </div>

                {/* Footer Info & Button */}
                <div className="projectCardFooter">
                  <div className="projectCardDates">
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <Calendar size={12} /> Imported:{" "}
                      {formatDisplayDate(p.importedAt)}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <Clock size={12} /> Updated: {lastUpdatedTime}
                    </div>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleOpenProject(p.id)}
                    leftIcon={<FolderOpen size={14} />}
                  >
                    Open
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : allProjects.length === 0 ? (
        /* Zero Projects Empty State */
        <div className="projectsEmptyCard">
          <div className="projectsEmptyIconRing">
            <Layers size={32} style={{ color: "var(--accent)" }} />
          </div>
          <h2
            style={{ fontSize: "18px", fontWeight: 700, marginBottom: "6px" }}
          >
            No Projects Available
          </h2>
          <p
            style={{
              fontSize: "13px",
              color: "var(--text-secondary)",
              marginBottom: "20px",
              maxWidth: "380px",
            }}
          >
            Import your OpenAPI specification (JSON or YAML) to visualize
            endpoints, schemas, and interactive sequence flows.
          </p>
          <Button
            to="/import"
            variant="primary"
            size="md"
            leftIcon={<Plus size={16} />}
          >
            Import Your First OpenAPI Project
          </Button>
        </div>
      ) : (
        /* Zero Search Matches State */
        <div className="projectsEmptyCard">
          <h2
            style={{ fontSize: "18px", fontWeight: 700, marginBottom: "6px" }}
          >
            No Matching Projects
          </h2>
          <p
            style={{
              fontSize: "13px",
              color: "var(--text-secondary)",
              marginBottom: "20px",
            }}
          >
            No projects matched your search term "{searchQuery}".
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setSearchQuery("")}
          >
            Clear Search Filter
          </Button>
        </div>
      )}

      {/* Rename Modal */}
      <RenameProjectModal
        isOpen={Boolean(renameTarget)}
        projectId={renameTarget?.id}
        initialName={renameTarget?.name || ""}
        initialVersion={renameTarget?.apiVersion || "1.0.0"}
        initialDescription={renameTarget?.description || ""}
        onClose={handleClose}
        onSubmit={handleRenameSubmit}
      />

      {/* Delete Dialog */}
      <DeleteProjectDialog
        isOpen={Boolean(deleteTarget)}
        projectName={deleteTarget?.name || ""}
        endpointCount={deleteTarget?.endpoints?.length || 0}
        flowCount={deleteTarget ? getProjectFlows(deleteTarget.id).length : 0}
        onClose={handleClose}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
