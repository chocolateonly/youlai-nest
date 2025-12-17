// MenuItem 接口
export interface MenuItem {
  parentId: string;
  name: string;
  type: number;
  routePath: string;
  component: string | null;
  perm: string | null;
  alwaysShow: number;
  keepAlive: number;
  visible: number;
  icon: string;
  redirect: string | null;
  id: string;
}

// Route 接口
export interface Route {
  path: string;
  component: string;
  name: string;
  meta: {
    title: string;
    icon: string;
    hidden: boolean;
    alwaysShow: boolean;
    keepAlive: boolean;
    roles?: string[];
  };
  children?: Route[];
}
