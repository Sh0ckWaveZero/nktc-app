// ** MUI Imports
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { useColorScheme } from '@mui/material/styles';
import { Settings } from '@/@core/context/settingsContext';
import { WeatherNight, WeatherSunny } from '@/@core/components/icon/lucide';

interface Props {
  settings: Settings;
  saveSettings: (values: Settings) => void;
}

const ModeToggler = (props: Props) => {
  // ** Props
  const { settings, saveSettings } = props;

  // ** MUI v7 Color Scheme Hook
  const { mode, setMode } = useColorScheme();
  const currentMode = mode ?? settings.mode;

  const handleModeToggle = () => {
    const newMode = currentMode === 'light' ? 'dark' : 'light';
    setMode(newMode);
    // Also update settings for backward compatibility
    saveSettings({ ...settings, modePreference: newMode });
  };

  const label = currentMode === 'dark' ? 'เปลี่ยนเป็นธีมสว่าง' : 'เปลี่ยนเป็นธีมมืด';

  return (
    <Tooltip title={label} arrow>
      <IconButton
        color='inherit'
        aria-label={label}
        aria-haspopup='true'
        onClick={handleModeToggle}
        sx={{ width: { xs: 44, sm: 36 }, height: { xs: 44, sm: 36 } }}
      >
        {currentMode === 'dark' ? <WeatherSunny sx={{ fontSize: 18 }} /> : <WeatherNight sx={{ fontSize: 18 }} />}
      </IconButton>
    </Tooltip>
  );
};

export default ModeToggler;
