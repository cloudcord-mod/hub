package dev.beefers.vendetta.manager.ui.theme

import androidx.compose.material3.Typography

import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import dev.beefers.vendetta.manager.R

private val nunito = FontFamily(Font(R.font.cc_nunito))
private val base = Typography()
val Typography = base.copy(
    displayLarge = base.displayLarge.copy(fontFamily = nunito),
    displayMedium = base.displayMedium.copy(fontFamily = nunito),
    displaySmall = base.displaySmall.copy(fontFamily = nunito),
    headlineLarge = base.headlineLarge.copy(fontFamily = nunito),
    headlineMedium = base.headlineMedium.copy(fontFamily = nunito),
    headlineSmall = base.headlineSmall.copy(fontFamily = nunito),
    titleLarge = base.titleLarge.copy(fontFamily = nunito),
    titleMedium = base.titleMedium.copy(fontFamily = nunito),
    titleSmall = base.titleSmall.copy(fontFamily = nunito),
    bodyLarge = base.bodyLarge.copy(fontFamily = nunito),
    bodyMedium = base.bodyMedium.copy(fontFamily = nunito),
    bodySmall = base.bodySmall.copy(fontFamily = nunito),
    labelLarge = base.labelLarge.copy(fontFamily = nunito),
    labelMedium = base.labelMedium.copy(fontFamily = nunito),
    labelSmall = base.labelSmall.copy(fontFamily = nunito),
)
