import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SourceAccordion } from "./SourceAccordion";

const labels = {
  toggleHint: "展开摘录",
  openLabel: "完整文章",
};

describe("SourceAccordion", () => {
  it("renders the source title and full content", () => {
    const { container } = render(
      <SourceAccordion
        {...labels}
        source={{
          id: "source-gs3",
          title: "GS3区别",
          content: "完整召回文档内容\n![](http://localhost:8080/assets/s4/i/484989_16.jpg)",
          snippet: "截断摘要",
        }}
      />,
    );

    expect(container.querySelector(".source-summary-title")).toHaveTextContent("GS3区别");
    expect(container.querySelector(".source-snippet-text")).toHaveTextContent("完整召回文档内容");
    expect(container.querySelector("img.source-media-image")).toHaveAttribute(
      "src",
      "http://localhost:8080/assets/s4/i/484989_16.jpg",
    );
  });

  it("normalizes legacy sources whose content still includes a markdown heading", () => {
    const { container } = render(
      <SourceAccordion
        {...labels}
        source={{
          id: "source-faq",
          title: "faq",
          snippet:
            "# GS3区别\n" +
            "【常见问法】GS3和GS1有什么区别？/新品有什么不同？/和GS1有什么不同？/GS3有什么区别吗\n" +
            "【解答】您好，主要是三大核心模块升级哦，您可参考图片哦~",
        }}
      />,
    );

    expect(container.querySelector(".source-summary-title")).toHaveTextContent("GS3区别");
    expect(container.querySelector(".source-snippet--full")).toHaveTextContent(
      "【常见问法】GS3和GS1有什么区别？/新品有什么不同？/和GS1有什么不同？/GS3有什么区别吗 【解答】您好，主要是三大核心模块升级哦，您可参考图片哦~",
    );
  });

  it("normalizes single-line legacy sources whose content still includes a markdown heading", () => {
    const { container } = render(
      <SourceAccordion
        {...labels}
        source={{
          id: "source-icgm",
          title: "faq",
          snippet:
            "# ICGM标准 【常见问法】GS3是否达到了ICGM的标准呢？ " +
            "【解答】 您好，2025年EASD（欧洲糖尿病研究学会）学术大会上公布的一项可行性研究报告显示，" +
            "GS3的核心指标全面达到 iCGM国际标准哦~",
        }}
      />,
    );

    expect(container.querySelector(".source-summary-title")).toHaveTextContent("ICGM标准");
    expect(container.querySelector(".source-snippet-text")).toHaveTextContent(
      "【常见问法】GS3是否达到了ICGM的标准呢？ 【解答】 您好，2025年EASD（欧洲糖尿病研究学会）学术大会上公布的一项可行性研究报告显示，GS3的核心指标全面达到 iCGM国际标准哦~",
    );
  });

  it("renders markdown image and video media while clamping text preview", () => {
    const { container } = render(
      <SourceAccordion
        {...labels}
        source={{
          id: "source-media",
          title: "GS3区别",
          content:
            "- GS3 is a new product with three core module upgrades compared to GS1.\n" +
            "- Its sensor dimensions are 24.8 mm x 17.8 mm x 2.9 mm.\n" +
            "- For visual reference, please check the image: ![](http://localhost:8080/assets/s4/i/484989_16.jpg) or ![](http://localhost:8080/assets/s1/i/484989_16.jpg).\n" +
            "- Video guide: ![](http://localhost:8080/assets/s4/v/guide.mp4)",
        }}
      />,
    );

    expect(container.querySelector(".source-snippet-text")).toHaveClass("source-snippet-text--clamped");
    expect(container.querySelector(".source-snippet--full")).toHaveTextContent("GS3 is a new product");
    expect(container).not.toHaveTextContent("![](");
    expect(container.querySelectorAll("img.source-media-image")).toHaveLength(2);
    expect(container.querySelector("video.source-media-video")).toHaveAttribute(
      "src",
      "http://localhost:8080/assets/s4/v/guide.mp4",
    );
  });

  it("opens source images in a maximized preview on double click", () => {
    const { container, queryByRole } = render(
      <SourceAccordion
        {...labels}
        source={{
          id: "source-gs3",
          title: "GS3区别",
          content: "完整召回文档内容\n![](http://localhost:8080/assets/s4/i/484989_16.jpg)",
        }}
      />,
    );

    const mediaButton = container.querySelector("button.source-media-button");
    expect(mediaButton).not.toBeNull();
    fireEvent.click(mediaButton!);
    expect(queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.doubleClick(mediaButton!);
    expect(queryByRole("dialog")).toBeInTheDocument();
    expect(container.querySelector("img.media-preview-image")).toHaveAttribute(
      "src",
      "http://localhost:8080/assets/s4/i/484989_16.jpg",
    );
  });
});
