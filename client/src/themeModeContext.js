import React, { createContext, useContext, useState } from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";

const ThemeModeContext = createContext();

export function ThemeModeProvider({ children }) {
  const [themeMode, setThemeMode] = useState("light");

  const theme = React.useMemo(
    () =>
      createTheme({
        palette: {
          mode: themeMode,
          primary: { main: "#1976d2" },
          secondary: { main: "#ff9800" },
          background: { default: themeMode === "dark" ? "#18181b" : "#f4f6fb" },
        },
        typography: {
          fontFamily: ["Roboto", "Helvetica Neue", "Arial", "sans-serif"].join(
            ","
          ),
        },
      }),
    [themeMode]
  );

  return (
    <ThemeModeContext.Provider value={{ themeMode, setThemeMode }}>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </ThemeModeContext.Provider>
  );
}

export function useThemeMode() {
  return useContext(ThemeModeContext);
}
