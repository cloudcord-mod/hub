package dev.beefers.vendetta.manager.ui.theme

import android.os.Build
import androidx.compose.ui.graphics.Color
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import dev.beefers.vendetta.manager.R
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext
import dev.beefers.vendetta.manager.domain.manager.PreferenceManager
import dev.beefers.vendetta.manager.domain.manager.Theme
import org.koin.compose.koinInject

@Composable
fun VendettaManagerTheme(
    content: @Composable () -> Unit
) {
    val prefs = koinInject<PreferenceManager>()
    val dynamicColor = prefs.monet
    val darkTheme = when (prefs.theme) {
        Theme.SYSTEM -> isSystemInDarkTheme()
        Theme.DARK -> true
        Theme.LIGHT -> false
    }

    val colorScheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            val context = LocalContext.current
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }

        darkTheme -> darkColorScheme(
            primary = Color(0xFFB9D5FF),
            onPrimary = Color(0xFF152542),
            primaryContainer = Color(0xFF24354E),
            onPrimaryContainer = Color(0xFFF0F5FF),
            background = Color(0xFF101A2A),
            onBackground = Color(0xFFF0F5FF),
            surface = Color(0xFF141F33),
            onSurface = Color(0xFFF0F5FF),
            surfaceVariant = Color(0xFF24354E),
            onSurfaceVariant = Color(0xFFBBCBE2),
            secondary = Color(0xFFA9C8F4),
        )
        else -> lightColorScheme(
            primary = Color(0xFF234A82),
            onPrimary = Color(0xFFF4F7FF),
            primaryContainer = Color(0xFFDEEDFF),
            onPrimaryContainer = Color(0xFF172843),
            background = Color(0xFFEDF5FF),
            onBackground = Color(0xFF172843),
            surface = Color(0xFFF2F7FF),
            onSurface = Color(0xFF172843),
            surfaceVariant = Color(0xFFDEEDFF),
            onSurfaceVariant = Color(0xFF384E6F),
            secondary = Color(0xFF375D90),
        )
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
    ) {
        Box(Modifier.fillMaxSize()) {
            Image(painterResource(R.drawable.cc_sky), null, Modifier.matchParentSize(), contentScale = ContentScale.Crop)
            Box(Modifier.matchParentSize().background(if (darkTheme) Color(0xAD101D31) else Color(0x82E6F3FF)))
            content()
        }
    }
}