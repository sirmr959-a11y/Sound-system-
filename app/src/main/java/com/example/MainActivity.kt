package com.example

import android.media.AudioManager
import android.media.ToneGenerator
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.ui.theme.*
import kotlinx.coroutines.delay
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.sin

data class Take(
  val id: String,
  val name: String,
  val rating: Int,
  val isSelected: Boolean,
  val notes: String
)

data class DawTrack(
  val id: String,
  val name: String,
  val category: String,
  val color: Color,
  val isMuted: Boolean = false,
  val isSolo: Boolean = false,
  val volume: Float = 0.85f,
  val isTakesExpanded: Boolean = false,
  val takes: List<Take>,
  val seed: Float
)

data class DawProject(
  val id: String,
  val name: String,
  val bpm: Int,
  val key: String,
  val durationSeconds: Float = 180f
)

class MainActivity : ComponentActivity() {
  private var toneGen: ToneGenerator? = null

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    enableEdgeToEdge()

    try {
      toneGen = ToneGenerator(AudioManager.STREAM_MUSIC, 70)
    } catch (_: Exception) {}

    setContent {
      SunoStudioProTheme {
        Scaffold(
          modifier = Modifier.fillMaxSize(),
          containerColor = StudioBg,
          contentWindowInsets = WindowInsets.safeDrawing
        ) { paddingValues ->
          DawStudioScreen(
            modifier = Modifier.padding(paddingValues),
            onPlayBeat = { toneType ->
              try {
                toneGen?.startTone(toneType, 40)
              } catch (_: Exception) {}
            }
          )
        }
      }
    }
  }

  override fun onDestroy() {
    super.onDestroy()
    try {
      toneGen?.release()
    } catch (_: Exception) {}
  }
}

@Composable
fun DawStudioScreen(
  modifier: Modifier = Modifier,
  onPlayBeat: (Int) -> Unit
) {
  val projects = remember {
    listOf(
      DawProject("1", "Golden Sunset", 120, "G Maj"),
      DawProject("2", "Cyberpunk Drive", 140, "D Min"),
      DawProject("3", "Solaris Lo-Fi", 88, "Bb Maj")
    )
  }

  var currentProject by remember { mutableStateOf(projects[0]) }
  var isPlaying by remember { mutableStateOf(false) }
  var currentTime by remember { mutableFloatStateOf(0f) }
  var isRecording by remember { mutableStateOf(false) }
  var recordingSeconds by remember { mutableIntStateOf(0) }
  var isLooping by remember { mutableStateOf(true) }

  // Dialogs
  var showExportDialog by remember { mutableStateOf(false) }
  var showSplitDialog by remember { mutableStateOf(false) }
  var splitProgress by remember { mutableFloatStateOf(0f) }
  var isSplitting by remember { mutableStateOf(false) }
  var showProjectMenu by remember { mutableStateOf(false) }

  // Tracks: Lead Vocals, Guitars, Bass Line, Drums
  var tracks by remember {
    mutableStateOf(
      listOf(
        DawTrack(
          id = "vocals",
          name = "Lead Vocals",
          category = "Vocals",
          color = VocalPink,
          volume = 0.85f,
          seed = 11f,
          takes = listOf(
            Take("v1", "Take 1 (Main Hook)", 5, true, "Crisp pitch, clear highs"),
            Take("v2", "Take 2 (Breathier)", 4, false, "Soft emotive tone"),
            Take("v3", "Take 3 (Ad-libs)", 3, false, "High falsetto runs")
          )
        ),
        DawTrack(
          id = "guitars",
          name = "Guitars",
          category = "Guitars",
          color = GuitarBlue,
          volume = 0.78f,
          seed = 42f,
          takes = listOf(
            Take("g1", "Take 1 (Stereo Chords)", 5, true, "Warm chorus modulation"),
            Take("g2", "Take 2 (Lead Melody)", 4, false, "Clean arpeggio picks")
          )
        ),
        DawTrack(
          id = "bass",
          name = "Bass Line",
          category = "Bass",
          color = BassPurple,
          volume = 0.82f,
          seed = 77f,
          takes = listOf(
            Take("b1", "Take 1 (Analog Moog)", 5, true, "Tight low-end punch"),
            Take("b2", "Take 2 (Distorted 808)", 4, false, "Heavy saturation")
          )
        ),
        DawTrack(
          id = "drums",
          name = "Drums",
          category = "Drums",
          color = DrumGreen,
          volume = 0.90f,
          seed = 99f,
          takes = listOf(
            Take("d1", "Take 1 (Acoustic Kit)", 5, true, "Punchy room dynamics"),
            Take("d2", "Take 2 (Trap Hats)", 4, false, "Fast triplet rolls")
          )
        )
      )
    )
  }

  // Playback timer loop
  LaunchedEffect(isPlaying, isLooping, currentProject.durationSeconds) {
    if (!isPlaying) return@LaunchedEffect
    var stepCounter = 0
    val beatDelay = ((60f / currentProject.bpm) * 1000f / 2f).toLong()

    while (isPlaying) {
      delay(beatDelay)
      currentTime += (beatDelay / 1000f)
      if (currentTime >= currentProject.durationSeconds) {
        if (isLooping) {
          currentTime = 0f
        } else {
          currentTime = currentProject.durationSeconds
          isPlaying = false
          break
        }
      }

      // Audio feedback beat
      val anySolo = tracks.any { it.isSolo }
      val drumsActive = tracks.find { it.id == "drums" }?.let { !it.isMuted && (!anySolo || it.isSolo) } ?: false
      if (drumsActive) {
        if (stepCounter % 2 == 0) {
          onPlayBeat(ToneGenerator.TONE_PROP_BEEP)
        } else {
          onPlayBeat(ToneGenerator.TONE_PROP_ACK)
        }
      }
      stepCounter = (stepCounter + 1) % 16
    }
  }

  // Recording counter
  LaunchedEffect(isRecording) {
    if (isRecording) {
      recordingSeconds = 0
      while (isRecording) {
        delay(1000)
        recordingSeconds++
      }
    }
  }

  // AI Stem split simulation
  LaunchedEffect(isSplitting) {
    if (isSplitting) {
      splitProgress = 0f
      while (splitProgress < 1f) {
        delay(250)
        splitProgress = (splitProgress + 0.15f).coerceAtMost(1f)
      }
      isSplitting = false
    }
  }

  Column(
    modifier = modifier
      .fillMaxSize()
      .background(StudioBg)
  ) {
    // 1. HEADER BAR: Title "Sound Studio", BPM (120) and Key (G Maj) controls, and "Export Stems" button with clean white background and light gray borders
    Surface(
      color = StudioSurface,
      tonalElevation = 1.dp,
      modifier = Modifier
        .fillMaxWidth()
        .border(1.dp, StudioBorder)
    ) {
      Row(
        modifier = Modifier
          .fillMaxWidth()
          .padding(horizontal = 12.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
      ) {
        // Logo and Project title
        Row(
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
          Box(
            modifier = Modifier
              .size(32.dp)
              .clip(RoundedCornerShape(8.dp))
              .background(
                Brush.linearGradient(listOf(AccentGold, AccentGoldDark, AccentAmber))
              )
              .border(1.dp, AccentGold.copy(alpha = 0.5f), RoundedCornerShape(8.dp)),
            contentAlignment = Alignment.Center
          ) {
            Icon(
              imageVector = Icons.Default.MusicNote,
              contentDescription = "Sound Studio",
              tint = Color.Black,
              modifier = Modifier.size(18.dp)
            )
          }

          Column {
            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
              Text(
                text = "Sound Studio",
                color = TextPrimary,
                fontWeight = FontWeight.Black,
                fontSize = 14.sp
              )
              Surface(
                color = AccentGold.copy(alpha = 0.15f),
                shape = RoundedCornerShape(4.dp),
                border = androidx.compose.foundation.BorderStroke(1.dp, AccentGold.copy(alpha = 0.5f))
              ) {
                Text(
                  text = "PRO",
                  color = AccentGoldDark,
                  fontSize = 9.sp,
                  fontWeight = FontWeight.Bold,
                  modifier = Modifier.padding(horizontal = 4.dp, vertical = 1.dp)
                )
              }
            }

            // Project Selector Clickable
            Box {
              Row(
                modifier = Modifier
                  .clickable { showProjectMenu = true }
                  .padding(top = 1.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(2.dp)
              ) {
                Text(
                  text = currentProject.name,
                  color = AccentGoldDark,
                  fontSize = 11.sp,
                  fontWeight = FontWeight.Bold
                )
                Icon(
                  imageVector = Icons.Default.ArrowDropDown,
                  contentDescription = "Select Project",
                  tint = AccentGoldDark,
                  modifier = Modifier.size(14.dp)
                )
              }

              DropdownMenu(
                expanded = showProjectMenu,
                onDismissRequest = { showProjectMenu = false },
                modifier = Modifier.background(StudioSurface)
              ) {
                projects.forEach { proj ->
                  DropdownMenuItem(
                    text = {
                      Text(
                        text = "${proj.name} (${proj.bpm} BPM / ${proj.key})",
                        color = if (proj.id == currentProject.id) AccentGoldDark else TextPrimary,
                        fontSize = 12.sp,
                        fontWeight = if (proj.id == currentProject.id) FontWeight.Bold else FontWeight.Normal
                      )
                    },
                    onClick = {
                      currentProject = proj
                      currentTime = 0f
                      showProjectMenu = false
                    }
                  )
                }
              }
            }
          }
        }

        // Center BPM (120) & Key (G Maj) Controls
        Row(
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(6.dp),
          modifier = Modifier
            .background(StudioSurfaceVariant, RoundedCornerShape(6.dp))
            .border(1.dp, StudioBorder, RoundedCornerShape(6.dp))
            .padding(horizontal = 8.dp, vertical = 4.dp)
        ) {
          Text(
            text = "${currentProject.bpm}",
            color = TextPrimary,
            fontSize = 12.sp,
            fontWeight = FontWeight.Bold,
            fontFamily = FontFamily.Monospace
          )
          Text(
            text = "BPM",
            color = TextMuted,
            fontSize = 9.sp,
            fontFamily = FontFamily.Monospace
          )
          Divider(
            color = StudioBorder,
            modifier = Modifier
              .height(12.dp)
              .width(1.dp)
          )
          Text(
            text = currentProject.key,
            color = AccentGoldDark,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold
          )
        }

        // Right: "Export Stems" button with Gold Styling
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
          IconButton(
            onClick = {
              showSplitDialog = true
              isSplitting = true
            },
            modifier = Modifier
              .size(34.dp)
              .background(StudioSurfaceVariant, RoundedCornerShape(6.dp))
              .border(1.dp, StudioBorder, RoundedCornerShape(6.dp))
              .testTag("split_stems_button")
          ) {
            Icon(
              imageVector = Icons.Default.AutoAwesome,
              contentDescription = "AI Split Stems",
              tint = AccentGoldDark,
              modifier = Modifier.size(16.dp)
            )
          }

          Button(
            onClick = { showExportDialog = true },
            colors = ButtonDefaults.buttonColors(
              containerColor = AccentGold,
              contentColor = Color.Black
            ),
            shape = RoundedCornerShape(6.dp),
            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
            modifier = Modifier
              .height(34.dp)
              .testTag("export_stems_button")
          ) {
            Icon(
              imageVector = Icons.Default.FileDownload,
              contentDescription = "Export",
              modifier = Modifier.size(14.dp)
            )
            Spacer(modifier = Modifier.width(4.dp))
            Text(text = "Export Stems", fontSize = 11.sp, fontWeight = FontWeight.Bold)
          }
        }
      }
    }

    // 2. TIMELINE RULER (0:00 to 3:00) with Light Background and GOLD PLAYHEAD MARKER
    TimeRulerBar(
      durationSeconds = currentProject.durationSeconds,
      currentTime = currentTime,
      bpm = currentProject.bpm,
      onSeek = { seekTime -> currentTime = seekTime }
    )

    // 3. MAIN WORKSPACE: LEFT CHANNEL RACK + TIMELINE WAVEFORM CANVAS WITH GOLD MOVING PLAYHEAD ON WHITE CANVAS
    Box(
      modifier = Modifier
        .weight(1f)
        .fillMaxWidth()
    ) {
      Row(modifier = Modifier.fillMaxSize()) {
        // Left Channel Rack: Lead Vocals, Guitars, Bass Line, Drums with Mute, Solo, Volume sliders, Take comping
        ChannelRackView(
          tracks = tracks,
          onToggleMute = { trackId ->
            tracks = tracks.map { if (it.id == trackId) it.copy(isMuted = !it.isMuted) else it }
          },
          onToggleSolo = { trackId ->
            tracks = tracks.map { if (it.id == trackId) it.copy(isSolo = !it.isSolo) else it }
          },
          onVolumeChange = { trackId, vol ->
            tracks = tracks.map { if (it.id == trackId) it.copy(volume = vol) else it }
          },
          onToggleTakes = { trackId ->
            tracks = tracks.map { if (it.id == trackId) it.copy(isTakesExpanded = !it.isTakesExpanded) else it }
          },
          onSelectTake = { trackId, takeId ->
            tracks = tracks.map { track ->
              if (track.id == trackId) {
                track.copy(takes = track.takes.map { it.copy(isSelected = it.id == takeId) })
              } else track
            }
          },
          modifier = Modifier
            .width(165.dp)
            .fillMaxHeight()
            .background(StudioSurface)
            .border(1.dp, StudioBorder)
        )

        // Main Timeline View with simulated colorful audio waveforms and moving GOLD playhead on white canvas
        TimelineWaveformCanvas(
          tracks = tracks,
          currentTime = currentTime,
          durationSeconds = currentProject.durationSeconds,
          bpm = currentProject.bpm,
          onSeek = { seekTime -> currentTime = seekTime },
          modifier = Modifier
            .weight(1f)
            .fillMaxHeight()
            .background(StudioBg)
        )
      }

      // Recording banner overlay if recording
      if (isRecording) {
        Surface(
          color = AccentRed,
          shape = RoundedCornerShape(8.dp),
          modifier = Modifier
            .align(Alignment.TopEnd)
            .padding(8.dp)
        ) {
          Row(
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp)
          ) {
            Box(
              modifier = Modifier
                .size(8.dp)
                .clip(CircleShape)
                .background(Color.White)
            )
            Text(
              text = "REC: ${formatTime(recordingSeconds.toFloat())}",
              color = Color.White,
              fontWeight = FontWeight.Bold,
              fontSize = 11.sp,
              fontFamily = FontFamily.Monospace
            )
          }
        }
      }
    }

    // 4. BOTTOM TRANSPORT BAR: Time counter, Play/Pause animation button, Reset button, Split Stems, and Record Vocal controls
    TransportBottomBar(
      currentTime = currentTime,
      duration = currentProject.durationSeconds,
      bpm = currentProject.bpm,
      isPlaying = isPlaying,
      isRecording = isRecording,
      isLooping = isLooping,
      onPlayPauseToggle = { isPlaying = !isPlaying },
      onReset = { currentTime = 0f },
      onLoopToggle = { isLooping = !isLooping },
      onRecordToggle = {
        if (!isRecording) {
          isRecording = true
          isPlaying = true
        } else {
          isRecording = false
          tracks = tracks.map { track ->
            if (track.id == "vocals") {
              val newTake = Take(
                id = "v${System.currentTimeMillis()}",
                name = "Take ${track.takes.size + 1} (Live)",
                rating = 5,
                isSelected = true,
                notes = "Recorded at ${formatTime(currentTime)}"
              )
              track.copy(
                takes = listOf(newTake) + track.takes.map { it.copy(isSelected = false) },
                isTakesExpanded = true
              )
            } else track
          }
        }
      },
      onSplitStems = {
        showSplitDialog = true
        isSplitting = true
      }
    )
  }

  // DIALOG: Export Multitrack Stems
  if (showExportDialog) {
    Dialog(onDismissRequest = { showExportDialog = false }) {
      Surface(
        shape = RoundedCornerShape(16.dp),
        color = StudioSurface,
        border = androidx.compose.foundation.BorderStroke(1.dp, StudioBorder),
        shadowElevation = 8.dp,
        modifier = Modifier.padding(16.dp)
      ) {
        Column(
          modifier = Modifier
            .fillMaxWidth()
            .padding(20.dp),
          verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
          Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
          ) {
            Icon(Icons.Default.FileDownload, contentDescription = null, tint = AccentGoldDark)
            Text(
              text = "Export Multitrack Stems",
              color = TextPrimary,
              fontWeight = FontWeight.Bold,
              fontSize = 16.sp
            )
          }

          Text(
            text = "Render isolated stems with active comping take selections and volume balances:",
            color = TextSecondary,
            fontSize = 12.sp
          )

          tracks.forEach { track ->
            Row(
              modifier = Modifier
                .fillMaxWidth()
                .background(StudioSurfaceVariant, RoundedCornerShape(8.dp))
                .border(1.dp, StudioBorder, RoundedCornerShape(8.dp))
                .padding(horizontal = 10.dp, vertical = 6.dp),
              horizontalArrangement = Arrangement.SpaceBetween,
              verticalAlignment = Alignment.CenterVertically
            ) {
              Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
              ) {
                Box(
                  modifier = Modifier
                    .size(8.dp)
                    .clip(CircleShape)
                    .background(track.color)
                )
                Text(text = track.name, color = TextPrimary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
              }
              Text(
                text = "WAV 24-bit / 48kHz",
                color = AccentGoldDark,
                fontSize = 10.sp,
                fontFamily = FontFamily.Monospace,
                fontWeight = FontWeight.Bold
              )
            }
          }

          Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.End,
            verticalAlignment = Alignment.CenterVertically
          ) {
            TextButton(onClick = { showExportDialog = false }) {
              Text("Cancel", color = TextSecondary)
            }
            Spacer(modifier = Modifier.width(8.dp))
            Button(
              onClick = { showExportDialog = false },
              colors = ButtonDefaults.buttonColors(
                containerColor = AccentGold,
                contentColor = Color.Black
              )
            ) {
              Text("Download Stems (.ZIP)", fontWeight = FontWeight.Bold, fontSize = 12.sp)
            }
          }
        }
      }
    }
  }

  // DIALOG: AI Neural Stem Split
  if (showSplitDialog) {
    Dialog(onDismissRequest = { showSplitDialog = false }) {
      Surface(
        shape = RoundedCornerShape(16.dp),
        color = StudioSurface,
        border = androidx.compose.foundation.BorderStroke(1.dp, StudioBorder),
        shadowElevation = 8.dp,
        modifier = Modifier.padding(16.dp)
      ) {
        Column(
          modifier = Modifier
            .fillMaxWidth()
            .padding(20.dp),
          verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
          Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
          ) {
            Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = AccentGoldDark)
            Text(
              text = "AI Neural Stem Separation",
              color = TextPrimary,
              fontWeight = FontWeight.Bold,
              fontSize = 16.sp
            )
          }

          Text(
            text = if (isSplitting) "Extracting isolated channels using harmonic demixing..." else "Separation completed successfully!",
            color = TextSecondary,
            fontSize = 12.sp
          )

          LinearProgressIndicator(
            progress = { splitProgress },
            modifier = Modifier
              .fillMaxWidth()
              .height(8.dp)
              .clip(RoundedCornerShape(4.dp)),
            color = AccentGold,
            trackColor = StudioSurfaceVariant
          )

          Text(
            text = "Status: ${(splitProgress * 100).toInt()}% • 4 Stems Isolated",
            color = AccentGoldDark,
            fontSize = 11.sp,
            fontFamily = FontFamily.Monospace,
            fontWeight = FontWeight.Bold
          )

          Button(
            onClick = { showSplitDialog = false },
            colors = ButtonDefaults.buttonColors(
              containerColor = AccentGold,
              contentColor = Color.Black
            ),
            modifier = Modifier.align(Alignment.End)
          ) {
            Text(if (isSplitting) "Processing..." else "Apply to Studio", fontSize = 12.sp, fontWeight = FontWeight.Bold)
          }
        }
      }
    }
  }
}

// -------------------------------------------------------------------------------------------------
// TIME RULER WITH LIGHT BACKGROUND AND GOLD PLAYHEAD NEEDLE
// -------------------------------------------------------------------------------------------------
@Composable
fun TimeRulerBar(
  durationSeconds: Float,
  currentTime: Float,
  bpm: Int,
  onSeek: (Float) -> Unit
) {
  Box(
    modifier = Modifier
      .fillMaxWidth()
      .height(30.dp)
      .background(StudioSurfaceVariant)
      .border(1.dp, StudioBorder)
      .pointerInput(Unit) {
        detectTapGestures { offset ->
          val ratio = (offset.x / size.width).coerceIn(0f, 1f)
          onSeek(ratio * durationSeconds)
        }
      }
      .pointerInput(Unit) {
        detectDragGestures { change, _ ->
          val ratio = (change.position.x / size.width).coerceIn(0f, 1f)
          onSeek(ratio * durationSeconds)
        }
      }
  ) {
    Canvas(modifier = Modifier.fillMaxSize()) {
      val w = size.width
      val h = size.height
      val stepSeconds = 15f
      val numSteps = (durationSeconds / stepSeconds).toInt()

      for (i in 0..numSteps) {
        val sec = i * stepSeconds
        val x = (sec / durationSeconds) * w

        val isMajor = i % 2 == 0
        val tickHeight = if (isMajor) h * 0.5f else h * 0.25f

        drawLine(
          color = if (isMajor) Color(0xFF9CA3AF) else Color(0xFFD1D5DB),
          start = Offset(x, h - tickHeight),
          end = Offset(x, h),
          strokeWidth = 1.dp.toPx()
        )
      }

      // Moving GOLD Playhead needle on ruler (#D4AF37)
      val playheadX = (currentTime / durationSeconds) * w
      drawLine(
        color = AccentGold,
        start = Offset(playheadX, 0f),
        end = Offset(playheadX, h),
        strokeWidth = 2.dp.toPx()
      )
      drawCircle(
        color = AccentGold,
        radius = 4.dp.toPx(),
        center = Offset(playheadX, 4.dp.toPx())
      )
    }

    // Time text labels along ruler
    Row(
      modifier = Modifier
        .fillMaxWidth()
        .padding(horizontal = 4.dp, vertical = 2.dp),
      horizontalArrangement = Arrangement.SpaceBetween
    ) {
      Text(text = "0:00", color = TextSecondary, fontSize = 9.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold)
      Text(text = "0:45", color = TextSecondary, fontSize = 9.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold)
      Text(text = "1:30", color = TextSecondary, fontSize = 9.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold)
      Text(text = "2:15", color = TextSecondary, fontSize = 9.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold)
      Text(text = "3:00", color = TextSecondary, fontSize = 9.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold)
    }
  }
}

// -------------------------------------------------------------------------------------------------
// CHANNEL RACK COMPONENT WITH LIGHT THEME
// -------------------------------------------------------------------------------------------------
@Composable
fun ChannelRackView(
  tracks: List<DawTrack>,
  onToggleMute: (String) -> Unit,
  onToggleSolo: (String) -> Unit,
  onVolumeChange: (String, Float) -> Unit,
  onToggleTakes: (String) -> Unit,
  onSelectTake: (String, String) -> Unit,
  modifier: Modifier = Modifier
) {
  LazyColumn(
    modifier = modifier,
    contentPadding = PaddingValues(bottom = 8.dp)
  ) {
    items(tracks) { track ->
      Column(
        modifier = Modifier
          .fillMaxWidth()
          .border(1.dp, StudioBorder)
          .padding(8.dp)
      ) {
        // Track Name & Color pill
        Row(
          modifier = Modifier.fillMaxWidth(),
          horizontalArrangement = Arrangement.SpaceBetween,
          verticalAlignment = Alignment.CenterVertically
        ) {
          Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp)
          ) {
            Box(
              modifier = Modifier
                .size(10.dp)
                .clip(CircleShape)
                .background(track.color)
            )
            Column {
              Text(
                text = track.name,
                color = TextPrimary,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                maxLines = 1
              )
              Text(
                text = track.category,
                color = TextMuted,
                fontSize = 9.sp
              )
            }
          }

          // Mute and Solo buttons (Solo is glowing gold #D4AF37)
          Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            Box(
              modifier = Modifier
                .size(22.dp)
                .clip(RoundedCornerShape(4.dp))
                .background(if (track.isMuted) AccentRed else StudioSurfaceVariant)
                .border(1.dp, if (track.isMuted) AccentRed else StudioBorder, RoundedCornerShape(4.dp))
                .clickable { onToggleMute(track.id) },
              contentAlignment = Alignment.Center
            ) {
              Text(
                text = "M",
                color = if (track.isMuted) Color.White else TextSecondary,
                fontSize = 10.sp,
                fontWeight = FontWeight.Bold
              )
            }

            Box(
              modifier = Modifier
                .size(22.dp)
                .clip(RoundedCornerShape(4.dp))
                .background(if (track.isSolo) AccentGold else StudioSurfaceVariant)
                .border(1.dp, if (track.isSolo) AccentGold else StudioBorder, RoundedCornerShape(4.dp))
                .clickable { onToggleSolo(track.id) },
              contentAlignment = Alignment.Center
            ) {
              Text(
                text = "S",
                color = if (track.isSolo) Color.Black else TextSecondary,
                fontSize = 10.sp,
                fontWeight = FontWeight.Bold
              )
            }
          }
        }

        // Volume slider
        Row(
          modifier = Modifier
            .fillMaxWidth()
            .padding(top = 4.dp),
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
          Slider(
            value = track.volume,
            onValueChange = { onVolumeChange(track.id, it) },
            modifier = Modifier
              .weight(1f)
              .height(20.dp),
            colors = SliderDefaults.colors(
              thumbColor = AccentGold,
              activeTrackColor = track.color,
              inactiveTrackColor = StudioBorder
            )
          )
          Text(
            text = "${(track.volume * 100).toInt()}%",
            color = TextSecondary,
            fontSize = 9.sp,
            fontFamily = FontFamily.Monospace,
            modifier = Modifier.width(26.dp)
          )
        }

        // Comping Take Lanes accordion
        Row(
          modifier = Modifier
            .fillMaxWidth()
            .clickable { onToggleTakes(track.id) }
            .padding(vertical = 2.dp),
          horizontalArrangement = Arrangement.SpaceBetween,
          verticalAlignment = Alignment.CenterVertically
        ) {
          Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(2.dp)
          ) {
            Icon(
              imageVector = if (track.isTakesExpanded) Icons.Default.ExpandLess else Icons.Default.ExpandMore,
              contentDescription = "Takes",
              tint = TextMuted,
              modifier = Modifier.size(14.dp)
            )
            Text(
              text = "Take Comping (${track.takes.size})",
              color = AccentGoldDark,
              fontSize = 10.sp,
              fontWeight = FontWeight.Bold
            )
          }

          val activeTakeName = track.takes.find { it.isSelected }?.name ?: "Take 1"
          Text(
            text = activeTakeName.take(8),
            color = TextSecondary,
            fontSize = 9.sp,
            fontFamily = FontFamily.Monospace
          )
        }

        if (track.isTakesExpanded) {
          Column(
            modifier = Modifier
              .fillMaxWidth()
              .padding(top = 4.dp)
              .background(StudioSurfaceVariant, RoundedCornerShape(4.dp))
              .border(1.dp, StudioBorder, RoundedCornerShape(4.dp))
              .padding(4.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp)
          ) {
            track.takes.forEach { take ->
              Row(
                modifier = Modifier
                  .fillMaxWidth()
                  .clip(RoundedCornerShape(3.dp))
                  .background(if (take.isSelected) AccentGold.copy(alpha = 0.15f) else Color.Transparent)
                  .clickable { onSelectTake(track.id, take.id) }
                  .padding(4.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
              ) {
                Column {
                  Text(
                    text = take.name,
                    color = if (take.isSelected) TextPrimary else TextSecondary,
                    fontSize = 9.sp,
                    fontWeight = if (take.isSelected) FontWeight.Bold else FontWeight.Normal
                  )
                  Text(
                    text = take.notes,
                    color = TextMuted,
                    fontSize = 8.sp,
                    maxLines = 1
                  )
                }
                if (take.isSelected) {
                  Icon(
                    imageVector = Icons.Default.Check,
                    contentDescription = "Selected",
                    tint = AccentGoldDark,
                    modifier = Modifier.size(12.dp)
                  )
                }
              }
            }
          }
        }
      }
    }
  }
}

// -------------------------------------------------------------------------------------------------
// TIMELINE WAVEFORM CANVAS WITH WHITE BACKGROUND & MOVING GOLD PLAYHEAD BAR (#D4AF37)
// -------------------------------------------------------------------------------------------------
@Composable
fun TimelineWaveformCanvas(
  tracks: List<DawTrack>,
  currentTime: Float,
  durationSeconds: Float,
  bpm: Int,
  onSeek: (Float) -> Unit,
  modifier: Modifier = Modifier
) {
  Box(
    modifier = modifier
      .pointerInput(Unit) {
        detectTapGestures { offset ->
          val ratio = (offset.x / size.width).coerceIn(0f, 1f)
          onSeek(ratio * durationSeconds)
        }
      }
      .pointerInput(Unit) {
        detectDragGestures { change, _ ->
          val ratio = (change.position.x / size.width).coerceIn(0f, 1f)
          onSeek(ratio * durationSeconds)
        }
      }
  ) {
    Canvas(modifier = Modifier.fillMaxSize()) {
      val w = size.width
      val h = size.height

      if (tracks.isEmpty()) return@Canvas
      val trackHeight = h / tracks.size

      // Clean white background
      drawRect(color = Color.White, size = size)

      // Light gray grid lines
      val beats = (durationSeconds * (bpm / 60f)).toInt()
      for (b in 0..beats step 4) {
        val barTime = (b * 60f) / bpm
        val x = (barTime / durationSeconds) * w
        drawLine(
          color = Color(0xFFE5E7EB),
          start = Offset(x, 0f),
          end = Offset(x, h),
          strokeWidth = 1.dp.toPx()
        )
      }

      // Draw tracks
      val anySolo = tracks.any { it.isSolo }

      tracks.forEachIndexed { index, track ->
        val yTop = index * trackHeight
        val isAudible = !track.isMuted && (!anySolo || track.isSolo)
        val centerY = yTop + trackHeight / 2f
        val maxAmp = (trackHeight / 2f) * 0.78f * track.volume

        // Track region border
        drawLine(
          color = Color(0xFFE5E7EB),
          start = Offset(0f, yTop + trackHeight),
          end = Offset(w, yTop + trackHeight),
          strokeWidth = 1.dp.toPx()
        )

        // Draw simulated waveform bars
        val barCount = 100
        val barWidth = (w / barCount) * 0.6f

        for (i in 0 until barCount) {
          val x = (i.toFloat() / barCount) * w
          val waveVal = sin(i * 0.25f + track.seed) * cos(i * 0.1f + track.seed * 1.5f)
          val amp = maxAmp * (0.25f + 0.75f * abs(waveVal))

          val waveColor = if (isAudible) track.color else Color(0xFF9CA3AF)

          drawRect(
            color = waveColor.copy(alpha = if (isAudible) 0.9f else 0.4f),
            topLeft = Offset(x, centerY - amp),
            size = Size(barWidth, amp * 2f)
          )
        }

        // Draw track badge label
        drawRect(
          color = if (isAudible) track.color else Color(0xFF9CA3AF),
          topLeft = Offset(8f, yTop + 8f),
          size = Size(4.dp.toPx(), 14.dp.toPx())
        )
      }

      // Live animated MOVING GOLD PLAYHEAD BAR (#D4AF37)
      val playheadX = (currentTime / durationSeconds) * w

      // Soft gold glow flare
      drawRect(
        brush = Brush.horizontalGradient(
          colors = listOf(Color.Transparent, AccentGold.copy(alpha = 0.35f), Color.Transparent),
          startX = playheadX - 10.dp.toPx(),
          endX = playheadX + 10.dp.toPx()
        ),
        topLeft = Offset(playheadX - 10.dp.toPx(), 0f),
        size = Size(20.dp.toPx(), h)
      )

      // Solid gold playhead line
      drawLine(
        color = AccentGold,
        start = Offset(playheadX, 0f),
        end = Offset(playheadX, h),
        strokeWidth = 2.5.dp.toPx()
      )
    }

    // Playhead time floating badge
    val percent = (currentTime / durationSeconds).coerceIn(0f, 1f)
    Box(
      modifier = Modifier
        .align(Alignment.TopStart)
        .offset(x = (percent * 240).dp, y = 4.dp)
        .background(AccentGold, RoundedCornerShape(4.dp))
        .padding(horizontal = 4.dp, vertical = 2.dp)
    ) {
      Text(
        text = formatTime(currentTime),
        color = Color.Black,
        fontSize = 9.sp,
        fontWeight = FontWeight.Bold,
        fontFamily = FontFamily.Monospace
      )
    }
  }
}

// -------------------------------------------------------------------------------------------------
// BOTTOM TRANSPORT BAR COMPONENT WITH WHITE THEME
// -------------------------------------------------------------------------------------------------
@Composable
fun TransportBottomBar(
  currentTime: Float,
  duration: Float,
  bpm: Int,
  isPlaying: Boolean,
  isRecording: Boolean,
  isLooping: Boolean,
  onPlayPauseToggle: () -> Unit,
  onReset: () -> Unit,
  onLoopToggle: () -> Unit,
  onRecordToggle: () -> Unit,
  onSplitStems: () -> Unit
) {
  Surface(
    color = StudioSurface,
    tonalElevation = 2.dp,
    modifier = Modifier
      .fillMaxWidth()
      .border(1.dp, StudioBorder)
  ) {
    Row(
      modifier = Modifier
        .fillMaxWidth()
        .padding(horizontal = 12.dp, vertical = 8.dp),
      horizontalArrangement = Arrangement.SpaceBetween,
      verticalAlignment = Alignment.CenterVertically
    ) {
      // Time display
      Column {
        Text(
          text = formatTime(currentTime),
          color = TextPrimary,
          fontSize = 15.sp,
          fontWeight = FontWeight.Black,
          fontFamily = FontFamily.Monospace
        )
        val beats = (currentTime * (bpm / 60f)).toInt()
        val bar = (beats / 4) + 1
        val beat = (beats % 4) + 1
        Text(
          text = "BAR $bar.$beat / ${formatTime(duration)}",
          color = AccentGoldDark,
          fontSize = 10.sp,
          fontFamily = FontFamily.Monospace,
          fontWeight = FontWeight.Bold
        )
      }

      // Center Controls (Reset, Animated Gold Play/Pause, Loop)
      Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp)
      ) {
        IconButton(
          onClick = onReset,
          modifier = Modifier
            .size(36.dp)
            .background(StudioSurfaceVariant, RoundedCornerShape(8.dp))
            .border(1.dp, StudioBorder, RoundedCornerShape(8.dp))
            .testTag("reset_button")
        ) {
          Icon(
            imageVector = Icons.Default.SkipPrevious,
            contentDescription = "Reset",
            tint = TextSecondary,
            modifier = Modifier.size(18.dp)
          )
        }

        // Play/Pause button with Gold Accent & Glow
        Button(
          onClick = onPlayPauseToggle,
          modifier = Modifier
            .size(46.dp)
            .testTag("play_pause_button"),
          shape = CircleShape,
          contentPadding = PaddingValues(0.dp),
          colors = ButtonDefaults.buttonColors(
            containerColor = AccentGold,
            contentColor = Color.Black
          )
        ) {
          Icon(
            imageVector = if (isPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
            contentDescription = if (isPlaying) "Pause" else "Play",
            tint = Color.Black,
            modifier = Modifier.size(24.dp)
          )
        }

        // Loop Toggle
        IconButton(
          onClick = onLoopToggle,
          modifier = Modifier
            .size(36.dp)
            .background(if (isLooping) AccentGold.copy(alpha = 0.2f) else StudioSurfaceVariant, RoundedCornerShape(8.dp))
            .border(1.dp, if (isLooping) AccentGold else StudioBorder, RoundedCornerShape(8.dp))
            .testTag("loop_button")
        ) {
          Icon(
            imageVector = Icons.Default.Repeat,
            contentDescription = "Loop",
            tint = if (isLooping) AccentGoldDark else TextSecondary,
            modifier = Modifier.size(18.dp)
          )
        }
      }

      // Right action buttons (Record Vocal & Split Stems)
      Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp)
      ) {
        IconButton(
          onClick = onSplitStems,
          modifier = Modifier
            .size(34.dp)
            .background(StudioSurfaceVariant, RoundedCornerShape(8.dp))
            .border(1.dp, StudioBorder, RoundedCornerShape(8.dp))
        ) {
          Icon(
            imageVector = Icons.Default.AutoAwesome,
            contentDescription = "Split Stems",
            tint = AccentGoldDark,
            modifier = Modifier.size(16.dp)
          )
        }

        Button(
          onClick = onRecordToggle,
          colors = ButtonDefaults.buttonColors(
            containerColor = if (isRecording) AccentRed else VocalPink.copy(alpha = 0.15f),
            contentColor = if (isRecording) Color.White else VocalPink
          ),
          shape = RoundedCornerShape(8.dp),
          contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
          modifier = Modifier
            .height(34.dp)
            .border(1.dp, if (isRecording) AccentRed else VocalPink.copy(alpha = 0.4f), RoundedCornerShape(8.dp))
            .testTag("record_vocal_button")
        ) {
          Icon(
            imageVector = Icons.Default.Mic,
            contentDescription = "Record Vocal",
            modifier = Modifier.size(14.dp)
          )
          Spacer(modifier = Modifier.width(4.dp))
          Text(
            text = if (isRecording) "Stop" else "Record",
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold
          )
        }
      }
    }
  }
}

fun formatTime(seconds: Float): String {
  val mins = (seconds / 60).toInt()
  val secs = (seconds % 60).toInt()
  val ms = ((seconds % 1) * 10).toInt()
  return String.format("%02d:%02d.%d", mins, secs, ms)
}
