"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Product } from "@/lib/catalog";

interface ProductTabsProps {
  product: Product;
}

export default function ProductTabs({ product }: ProductTabsProps) {
  const [activeTab, setActiveTab] = useState<string>("description");

  return (
    <section className="flat-spacing-17 pt_0">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <div className="widget-tabs style-has-border">
              <ul className="widget-menu-tab">
                <li
                  className={`item-title ${activeTab === "description" ? "active" : ""}`}
                  onClick={() => setActiveTab("description")}
                >
                  <span className="inner">Description</span>
                </li>
                <li
                  className={`item-title ${activeTab === "additional" ? "active" : ""}`}
                  onClick={() => setActiveTab("additional")}
                >
                  <span className="inner">Additional Information</span>
                </li>
                <li
                  className={`item-title ${activeTab === "review" ? "active" : ""}`}
                  onClick={() => setActiveTab("review")}
                >
                  <span className="inner">Review</span>
                </li>
                <li
                  className={`item-title ${activeTab === "shipping" ? "active" : ""}`}
                  onClick={() => setActiveTab("shipping")}
                >
                  <span className="inner">Shipping</span>
                </li>
                <li
                  className={`item-title ${activeTab === "return" ? "active" : ""}`}
                  onClick={() => setActiveTab("return")}
                >
                  <span className="inner">Return Policies</span>
                </li>
              </ul>

              <div className="widget-content-tab">
                {/* Tab 1: Description */}
                {activeTab === "description" && (
                  <div className="widget-content-inner active">
                    <div>
                      <p className="mb_30">{product.description}</p>
                      <div className="tf-product-des-demo">
                        <div className="right">
                          <h3 className="fs-16 fw-5">Package Includes</h3>
                          <ul>
                            {product.packageIncludes.map((item, i) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                          <h3 className="fs-16 fw-5">Features &amp; Craftsmanship</h3>
                          <ul className="mb-0">
                            {product.craftsmanship.map((item, i) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="left">
                          <h3 className="fs-16 fw-5">Materials &amp; Care</h3>
                          <div className="d-flex gap-10 mb_15 align-items-center">
                            <div className="icon">
                              <i className="icon-dry-clean" />
                            </div>
                            <span>Dry clean only by luxury garment care specialists.</span>
                          </div>
                          <div className="d-flex gap-10 mb_15 align-items-center">
                            <div className="icon">
                              <i className="icon-iron" />
                            </div>
                            <span>Cool steam iron on reverse side if needed.</span>
                          </div>
                          <div className="d-flex gap-10 mb_15 align-items-center">
                            <div className="icon">
                              <i className="icon-bleach" />
                            </div>
                            <span>Do not bleach or treat with chlorine agents.</span>
                          </div>
                          <div className="d-flex gap-10 align-items-center">
                            <div className="icon">
                              <i className="icon-hanger" />
                            </div>
                            <span>Store on a wide-shoulder wooden hanger in a suit cover.</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 2: Additional Info */}
                {activeTab === "additional" && (
                  <div className="widget-content-inner active">
                    <table className="tf-pr-attrs">
                      <tbody>
                        <tr className="tf-attr-pa-color">
                          <th className="tf-attr-label">Color</th>
                          <td className="tf-attr-value">
                            <p>{product.colors ? product.colors.join(", ") : "Royal Navy & Gold, Imperial Black & Gold"}</p>
                          </td>
                        </tr>
                        <tr className="tf-attr-pa-size">
                          <th className="tf-attr-label">Size (Chest)</th>
                          <td className="tf-attr-value">
                            <p>{product.sizes.join(", ")}</p>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Tab 3: Reviews */}
                {activeTab === "review" && (
                  <div className="widget-content-inner active">
                    <div className="tab-reviews write-cancel-review-wrap">
                      <div className="tab-reviews-heading">
                        <div className="top">
                          <div className="text-center">
                            <h1 className="number fw-6">{product.rating}</h1>
                            <div className="list-star">
                              <i className="icon icon-star" />
                              <i className="icon icon-star" />
                              <i className="icon icon-star" />
                              <i className="icon icon-star" />
                              <i className="icon icon-star" />
                            </div>
                            <p>({product.reviewsCount} Ratings)</p>
                          </div>
                          <div className="rating-score">
                            <div className="item">
                              <div className="number-1 text-caption-1">5</div>
                              <i className="icon icon-star" />
                              <div className="line-bg">
                                <div style={{ width: "94.67%" }} />
                              </div>
                              <div className="number-2 text-caption-1">59</div>
                            </div>
                            <div className="item">
                              <div className="number-1 text-caption-1">4</div>
                              <i className="icon icon-star" />
                              <div className="line-bg">
                                <div style={{ width: "60%" }} />
                              </div>
                              <div className="number-2 text-caption-1">46</div>
                            </div>
                            <div className="item">
                              <div className="number-1 text-caption-1">3</div>
                              <i className="icon icon-star" />
                              <div className="line-bg">
                                <div style={{ width: "0%" }} />
                              </div>
                              <div className="number-2 text-caption-1">0</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Comments list */}
                      <div className="reply-comment cancel-review-wrap mt_30">
                        <h5 className="mb_24">Client Impressions</h5>
                        <div className="reply-comment-wrap">
                          <div className="reply-comment-item">
                            <div className="user">
                              <div className="image">
                                <Image src="/images/collections/collection-circle-9.jpg" alt="Client" width={54} height={54} style={{ objectFit: "cover" }} />
                              </div>
                              <div>
                                <h6>
                                  <span className="link">Superb royal craftsmanship that exceeds expectations</span>
                                </h6>
                                <div className="day text_black-2">2 days ago</div>
                              </div>
                            </div>
                            <p className="text_black-2">
                              Ordered for my reception night in London. Masterji took detailed measurements over video call and the zardozi embroidery finish was absolutely breathtaking.
                            </p>
                          </div>
                          <div className="reply-comment-item type-reply">
                            <div className="user">
                              <div className="image">
                                <Image src="/images/collections/collection-circle-10.jpg" alt="Alsh Designer" width={54} height={54} style={{ objectFit: "cover" }} />
                              </div>
                              <div>
                                <h6>
                                  <span className="link">Reply from Alsh Atelier</span>
                                </h6>
                                <div className="day text_black-2">1 day ago</div>
                              </div>
                            </div>
                            <p className="text_black-2">
                              Thank you for your royal patronage! It was our honour to handcraft this heirloom ensemble for your celebration.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 4: Shipping */}
                {activeTab === "shipping" && (
                  <div className="widget-content-inner active">
                    <div className="tf-page-privacy-policy">
                      <div className="title">Bespoke Couture Delivery Policy</div>
                      <p>
                        Every couture piece is crafted individually by senior master karigars. Standard domestic bespoke orders dispatch within 7-10 business days with insured express courier. International shipments via DHL Express deliver within 12-26 days.
                      </p>
                    </div>
                  </div>
                )}

                {/* Tab 5: Return Policies */}
                {activeTab === "return" && (
                  <div className="widget-content-inner active">
                    <p className="text-center text-paragraph">
                      Bespoke Couture: 80% Premium Italian Wool, 20% Silk Blend, 100% Breathable Cupro Lining. Alterations are offered complimentary at all our flagship ateliers.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
