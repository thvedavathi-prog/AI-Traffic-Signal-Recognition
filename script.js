
const MODEL_URL = "https://teachablemachine.withgoogle.com/models/nwQiP_gKW/";

let model;
let selectedImage = null;

const imageUpload = document.getElementById("imageUpload");
const previewImage = document.getElementById("previewImage");
const inspectBtn = document.getElementById("inspectBtn");

imageUpload.addEventListener("change", function () {
    const file = this.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image file.");
        return;
    }

    if (selectedImage) {
        URL.revokeObjectURL(selectedImage);
    }

    selectedImage = URL.createObjectURL(file);

    previewImage.src = selectedImage;
    previewImage.style.display = "inline-block";

    document.getElementById("signalResult").innerText =
        "Image uploaded successfully";

    document.getElementById("confidence").innerText =
        "Confidence: --";

    document.getElementById("message").innerText =
        "Click Inspect Traffic Signal.";
});

async function predictImage() {
    if (!previewImage.src || !selectedImage) {
        alert("Please upload a traffic signal image first.");
        return;
    }

    inspectBtn.disabled = true;
    inspectBtn.innerText = "Inspecting...";

    try {
        if (!model) {
            model = await tmImage.load(
                MODEL_URL + "model.json",
                MODEL_URL + "metadata.json"
            );
        }

        const predictions = await model.predict(previewImage);

        predictions.sort((a, b) => b.probability - a.probability);

        const bestPrediction = predictions[0];

        const signal = bestPrediction.className.toLowerCase();
        const confidence = (bestPrediction.probability * 100).toFixed(2);

        document.getElementById("signalResult").innerText =
            bestPrediction.className;

        document.getElementById("confidence").innerText =
            "Confidence: " + confidence + "%";

        let message = "Traffic signal identified.";

        if (signal.includes("red")) {
            message = "STOP! Do not cross the road.";
        } else if (signal.includes("yellow")) {
            message = "WAIT! Prepare to stop.";
        } else if (signal.includes("green")) {
            message = "GO when the road is clear and safe.";
        }

        document.getElementById("message").innerText = message;

    } catch (error) {
        console.error(error);
        alert("Unable to load the AI model. Check your internet connection and model URL.");
    } finally {
        inspectBtn.disabled = false;
        inspectBtn.innerText = "Inspect Traffic Signal";
    }
}

function clearImage() {
    if (selectedImage) {
        URL.revokeObjectURL(selectedImage);
    }

    selectedImage = null;
    imageUpload.value = "";
    previewImage.src = "";
    previewImage.style.display = "none";

    document.getElementById("signalResult").innerText =
        "Waiting for image...";

    document.getElementById("confidence").innerText =
        "Confidence: --";

    document.getElementById("message").innerText =
        "Upload an image to begin.";
}
