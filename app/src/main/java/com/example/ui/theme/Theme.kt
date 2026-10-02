package com.example.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val SoundStudioColorScheme = lightColorScheme(
  primary = AccentGold,
  onPrimary = Color.Black,
  primaryContainer = StudioSurfaceVariant,
  onPrimaryContainer = AccentGoldDark,
  secondary = GuitarBlue,
  onSecondary = Color.White,
  tertiary = VocalPink,
  background = StudioBg,
  onBackground = TextPrimary,
  surface = StudioSurface,
  onSurface = TextPrimary,
  surfaceVariant = StudioSurfaceVariant,
  onSurfaceVariant = TextSecondary,
  outline = StudioBorder
)

@Composable
fun SunoStudioProTheme(content: @Composable () -> Unit) {
  MaterialTheme(
    colorScheme = SoundStudioColorScheme,
    typography = Typography,
    content = content
  )
}
