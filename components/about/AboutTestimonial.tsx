import React from "react";
import Image from "next/image";

export default function AboutTestimonial() {
  return (
    <section className="flat-testimonial-v2 flat-spacing-24">
      <div className="container">
        <div className="wrapper-thumbs-testimonial-v2 flat-thumbs-testimonial">
          <div className="box-left">
            <div className="testimonial-item lg lg-2">
              <h4 className="mb_40">Words from Our Grooms</h4>
              <div className="icon">
                <Image src="/images/item/quote.svg" alt="Quote" width={36} height={36} />
              </div>
              <div className="rating mb_20">
                <i className="icon-star" />
                <i className="icon-star" />
                <i className="icon-star" />
                <i className="icon-star" />
                <i className="icon-star" />
              </div>
              <p className="text">
                &ldquo;The Royal Embroidered Sherwani I wore for my wedding in Udaipur was absolute royal
                perfection. The intricate zardozi motifs, the rich Banarasi brocade, and the bespoke fit
                made me feel like royalty. Direct ordering and communication via WhatsApp made the whole process
                effortless.&rdquo;
              </p>
              <div className="author box-author">
                <div className="content">
                  <div className="name">Vikramaditya Singhania</div>
                  <span className="fs-14 text-muted">Jaipur, Rajasthan</span>
                </div>
              </div>
            </div>
          </div>
          <div className="box-right">
            <div className="img-sw-thumb" style={{ borderRadius: "12px", overflow: "hidden" }}>
              <Image
                className="img-product"
                src="https://ecommercephotographyindia.com/assets/img/gallery/main/model/3.jpg"
                alt="Royal Sherwani Groom"
                width={520}
                height={450}
                sizes="(max-width: 768px) 100vw, 520px"
                style={{ width: "100%", height: "450px", objectFit: "cover", objectPosition: "top center" }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
