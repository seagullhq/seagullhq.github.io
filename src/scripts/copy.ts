// "Copy" buttons: put the text of data-copy on the clipboard and say so for a moment.
for (const button of document.querySelectorAll<HTMLButtonElement>("[data-copy]")) {
    const label = button.querySelector("span")!;
    const idle = label.textContent;

    button.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(button.dataset.copy!);
            label.textContent = "Copied";
        } catch {
            label.textContent = "Select and copy";
        }
        setTimeout(() => (label.textContent = idle), 1800);
    });
}
