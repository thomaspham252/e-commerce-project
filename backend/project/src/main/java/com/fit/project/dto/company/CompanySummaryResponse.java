package com.fit.project.dto.company;

import com.fit.project.entity.Company;
import com.fit.project.enums.VerificationStatus;

public record CompanySummaryResponse(
        Integer id,
        String name,
        String legalName,
        String logo,
        String industry,
        String size,
        String address,
        String description,
        String website,
        VerificationStatus verificationStatus,
        long openJobsCount,
        Double rating,
        long reviewCount,
        Boolean isTopEmployer
) {
    public static CompanySummaryResponse of(Company c, long openJobsCount, Double rating, long reviewCount) {
        return of(c, openJobsCount, rating, reviewCount, false);
    }

    public static CompanySummaryResponse of(Company c, long openJobsCount, Double rating, long reviewCount, boolean isTopEmployer) {
        return new CompanySummaryResponse(
                c.getId(),
                c.getName(),
                c.getLegalName(),
                c.getLogo(),
                c.getIndustry(),
                c.getSize(),
                c.getAddress(),
                c.getDescription(),
                c.getWebsite(),
                c.getVerificationStatus(),
                openJobsCount,
                rating,
                reviewCount,
                isTopEmployer
        );
    }
}
