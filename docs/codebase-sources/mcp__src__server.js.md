# mcp/src/server.js

**Lines:** 663 | **Language:** JavaScript | **Subsystem:** core
**Tags:** anthropic, crypto, hyde, javascript, openai, rls, supabase

## Purpose
Load .env from mcp/ directory (not cwd, which may be project root)

## Dependencies
- `dotenv` (external): dotenv
- `url` (external): fileURLToPath
- `path` (external): dirname, join
- `@modelcontextprotocol/sdk/server/mcp.js` (external): McpServer
- `@modelcontextprotocol/sdk/server/stdio.js` (external): StdioServerTransport
- `zod` (external): z
- `./tools/query-memory.js` (local): queryMemory
- `./tools/search-entities.js` (local): searchEntities
- `./tools/save-note.js` (local): saveNote
- `./tools/get-preferences.js` (local): getPreferences
- `./tools/set-memory-mode.js` (local): setMemoryMode
- `./tools/ingest-session.js` (local): ingestSession
- `./tools/query-costs.js` (local): queryCosts
- `./tools/query-token-stats.js` (local): queryTokenStats
- `./tools/create-project.js` (local): createProject
- `./tools/list-projects.js` (local): listProjects
- `./tools/set-active-project.js` (local): setActiveProject
- `./tools/assign-to-project.js` (local): assignToProject
- `./tools/project-debrief.js` (local): projectDebrief
- `./tools/set-vault-pin.js` (local): setVaultPin
- `./tools/list-notebooks.js` (local): listNotebooksHandler
- `./tools/create-notebook.js` (local): createNotebookHandler
- `./tools/push-project-to-notebook.js` (local): pushProjectToNotebookHandler
- `./tools/ask-notebook.js` (local): askNotebookHandler
- `./tools/add-source.js` (local): addSourceHandler
- `./tools/list-sources.js` (local): listSourcesHandler
- `./tools/delete-source.js` (local): deleteSourceHandler
- `./tools/get-source.js` (local): getSourceHandler
- `./tools/rename-notebook.js` (local): renameNotebookHandler
- `./tools/delete-notebook.js` (local): deleteNotebookHandler
- `./tools/get-conversation-history.js` (local): getConversationHistoryHandler
- `./tools/get-notebook-summary.js` (local): getNotebookSummaryHandler
- `./tools/generate-artifact.js` (local): generateArtifactHandler
- `./tools/list-artifacts.js` (local): listArtifactsHandler
- `./tools/delete-artifact.js` (local): deleteArtifactHandler
- `./tools/get-artifact-content.js` (local): getArtifactContentHandler
- `./tools/start-research.js` (local): startResearchHandler
- `./tools/poll-research.js` (local): pollResearchHandler
- `./tools/import-research.js` (local): importResearchHandler
- `./tools/create-notebook-note.js` (local): createNotebookNoteHandler
- `./tools/list-notebook-notes.js` (local): listNotebookNotesHandler
- `./tools/update-notebook-note.js` (local): updateNotebookNoteHandler
- `./tools/delete-notebook-note.js` (local): deleteNotebookNoteHandler
- `./tools/generate-mind-map.js` (local): generateMindMapHandler
- `./tools/save-lesson.js` (local): saveLessonHandler
- `./tools/download-artifact.js` (local): downloadArtifactHandler
- `./tools/search-youtube.js` (local): searchYoutubeHandler
- `./tools/youtube-channels.js` (local): youtubeChannelsHandler
- `./tools/search-across-notebooks.js` (local): searchAcrossNotebooksHandler
- `./tools/recommend-notebooks.js` (local): recommendNotebooksHandler
- `./tools/link-related-notebooks.js` (local): linkRelatedNotebooksHandler
