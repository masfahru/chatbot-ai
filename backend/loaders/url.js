import { CheerioWebBaseLoader } from "@langchain/community/document_loaders/web/cheerio";
import * as cheerio from "cheerio";

import { cleanText } from "../helper.js";

function cleanHtml(html) {
  const $ = cheerio.load(html);
  // Remove all style tags
  $("style").remove();
  // Remove all script tags
  $("script").remove();
  // remova all img tags
  $("img").remove();
  // remove all noscript tags
  $("noscript").remove();

  // Change li and ul to be separated by new lines
  ["a", "li", "ul", "p"].forEach((tag) => {
    $(tag).each((i, el) => {
      $(el).text("\n" + $(el).text() + "\n");
    });
  });

  return $("body").text();
}

const extractURL = async (url) => {
  const loaderWithSelector = new CheerioWebBaseLoader(url, {
    selector: "body",
  });

  const docsWithSelector = await loaderWithSelector.scrape();

  const currentHtml = docsWithSelector.html();
  return cleanText(cleanHtml(currentHtml));
};

export { extractURL };
