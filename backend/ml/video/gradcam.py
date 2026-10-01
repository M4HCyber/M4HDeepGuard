"""
M4HDeepGuard - Grad-CAM visualization.
Highlights which spatial regions of a representative frame most
influenced the model's deepfake prediction.
"""
import os
import uuid

import numpy as np
import tensorflow as tf
import cv2


def compute_gradcam_heatmap(
    efficientnet_backbone,
    frame_batch_single,
    last_conv_layer_name="top_conv",
    grad_model=None,
):
    """
    frame_batch_single: shape (1, 224, 224, 3) — a single representative frame.
    Returns a normalized heatmap (H, W) in range [0, 1].
    """
    if grad_model is None:
        grad_model = tf.keras.models.Model(
            inputs=efficientnet_backbone.input,
            outputs=[efficientnet_backbone.get_layer(last_conv_layer_name).output, efficientnet_backbone.output],
        )

    with tf.GradientTape() as tape:
        conv_output, predictions = grad_model(frame_batch_single)
        loss = predictions[:, 0] if predictions.shape[-1] == 1 else tf.reduce_max(predictions[0])

    grads = tape.gradient(loss, conv_output)
    pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))

    conv_output = conv_output[0]
    heatmap = tf.reduce_sum(tf.multiply(pooled_grads, conv_output), axis=-1)
    heatmap = tf.maximum(heatmap, 0) / (tf.reduce_max(heatmap) + 1e-8)
    return heatmap.numpy()


def render_gradcam_overlay(original_frame_rgb, heatmap, reports_folder, alpha=0.45):
    """
    Overlays the Grad-CAM heatmap onto the original frame and saves it as a
    PNG. Returns the relative stored filename.
    """
    heatmap_resized = cv2.resize(heatmap, (original_frame_rgb.shape[1], original_frame_rgb.shape[0]))
    heatmap_uint8 = np.uint8(255 * heatmap_resized)
    heatmap_color = cv2.applyColorMap(heatmap_uint8, cv2.COLORMAP_JET)
    heatmap_color = cv2.cvtColor(heatmap_color, cv2.COLOR_BGR2RGB)

    original_uint8 = np.uint8(original_frame_rgb * 255) if original_frame_rgb.max() <= 1.0 else original_frame_rgb.astype(np.uint8)
    overlay = cv2.addWeighted(original_uint8, 1 - alpha, heatmap_color, alpha, 0)

    filename = f"gradcam_{uuid.uuid4().hex}.png"
    output_path = os.path.join(reports_folder, filename)
    cv2.imwrite(output_path, cv2.cvtColor(overlay, cv2.COLOR_RGB2BGR))
    return filename
