import { createHashRouter } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { WorkspaceLayout } from '@/layouts/WorkspaceLayout';
import { HomePage } from '@/features/projects/HomePage';
import { ImportPage } from '@/features/import-openapi/ImportPage';
import { ProjectOverviewPage } from '@/features/projects/ProjectOverviewPage';
import { EndpointExplorerPage } from '@/features/endpoints/EndpointExplorerPage';
import { SchemaExplorerPage } from '@/features/schemas/SchemaExplorerPage';
import { ApiMapPage } from '@/features/api-map/ApiMapPage';
import { FlowsListPage } from '@/features/flows/FlowsListPage';
import { FlowBuilderPage } from '@/features/flows/FlowBuilderPage';
import { ProjectSettingsPage } from '@/features/projects/ProjectSettingsPage';

import { ProjectsListPage } from '@/features/projects/ProjectsListPage';

export const router = createHashRouter([
  {
    element: <PublicLayout />,
    children: [
      {
        path: '/',
        element: <HomePage />,
      },
      {
        path: '/projects',
        element: <ProjectsListPage />,
      },
      {
        path: '/import',
        element: <ImportPage />,
      },
      {
        path: '*',
        element: <div style={{ padding: '2rem', textAlign: 'center' }}>Page not found.</div>,
      },
    ],
  },
  {
    path: '/project/:projectId',
    element: <WorkspaceLayout />,
    children: [
      {
        index: true,
        element: <ProjectOverviewPage />,
      },
      {
        path: 'endpoints',
        element: <EndpointExplorerPage />,
      },
      {
        path: 'schemas',
        element: <SchemaExplorerPage />,
      },
      {
        path: 'map',
        element: <ApiMapPage />,
      },
      {
        path: 'flows',
        element: <FlowsListPage />,
      },
      {
        path: 'flows/:flowId',
        element: <FlowBuilderPage />,
      },
      {
        path: 'settings',
        element: <ProjectSettingsPage />,
      },
      {
        path: '*',
        element: <div style={{ padding: '2rem', textAlign: 'center' }}>Project page not found.</div>,
      },
    ],
  },
]);
