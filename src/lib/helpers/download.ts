export const downloadJson = (data: object, filename: string) => {
  const jsonData = JSON.stringify(data);
  const link = document.createElement("a");

  link.setAttribute(
    "href",
    "data:text/plain;charset=utf-8," + encodeURIComponent(jsonData),
  );
  link.setAttribute("download", `${filename}.json`);
  link.style.display = "none";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
