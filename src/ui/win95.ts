"use client";

/**
 * Punto único de entrada a win95ui.
 *
 * win95ui (0.1.5) no declara "use client" y varios componentes usan hooks,
 * así que no se pueden usar directamente en Server Components.
 * Este archivo los marca como componentes de cliente. Importa SIEMPRE desde "@/ui/win95",
 * nunca desde "win95ui", para que al actualizar la librería se cambie un solo lugar.
 *
 * Next.js no admite `export *` en un archivo "use client": cada componente se lista a mano.
 */
export {
  Badge,
  Button,
  Checkbox,
  DataGrid,
  GroupBox,
  HourglassCursor,
  Icon,
  ListView,
  Menu,
  MenuBar,
  MessageBox,
  ProgressBar,
  Radio,
  Select,
  Slider,
  StartMenu,
  StatusBar,
  Switch,
  Tabs,
  Taskbar,
  TextField,
  ThemeProvider,
  Tooltip,
  TreeView,
  Window,
} from "win95ui";
