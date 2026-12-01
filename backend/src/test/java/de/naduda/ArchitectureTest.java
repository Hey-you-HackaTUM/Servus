package de.naduda;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noFields;
import static com.tngtech.archunit.library.dependencies.SlicesRuleDefinition.slices;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.repository.Repository;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RestController;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;

import de.naduda.infrastructure.web.DeskApi;
import jakarta.persistence.Entity;

/**
 * The structure of the backend, checked on every build.
 *
 * <pre>
 * features/challenge              the engine: challenges of any type
 * features/challenge/types/x      one challenge type each; plugs into the engine, knows no other type
 * features/moderation, sticker    features that work on challenges of any type
 * features/identity               who may sign in to the quest desk; knows no other feature
 * infrastructure, shared          technical parts and small shared types; know no feature
 * </pre>
 *
 * Inside a feature: controller, dto, model, repository, service (plus spi and config where needed).
 */
@AnalyzeClasses(packages = "de.naduda", importOptions = ImportOption.DoNotIncludeTests.class)
class ArchitectureTest {

    private static final String ENGINE = "de.naduda.features.challenge.[controller|dto|model|repository|service|spi|config]..";
    private static final String TYPES = "de.naduda.features.challenge.types..";
    private static final String MODERATION = "de.naduda.features.moderation..";
    private static final String STICKERS = "de.naduda.features.sticker..";

    // ---------- who may know whom ----------

    @ArchTest
    static final ArchRule theEngineKnowsNoChallengeTypeAndNoOtherFeature = noClasses().that().resideInAPackage(ENGINE)
            .should().dependOnClassesThat().resideInAnyPackage(TYPES, MODERATION, STICKERS);

    @ArchTest
    static final ArchRule challengeTypesDoNotKnowEachOther = slices()
            .matching("de.naduda.features.challenge.types.(*)..").should().notDependOnEachOther();

    @ArchTest
    static final ArchRule theReviewKnowsNoChallengeType = noClasses().that().resideInAPackage(MODERATION)
            .should().dependOnClassesThat().resideInAnyPackage(TYPES, STICKERS);

    @ArchTest
    static final ArchRule stickersKnowOnlyTheEngine = noClasses().that().resideInAPackage(STICKERS)
            .should().dependOnClassesThat().resideInAnyPackage(TYPES, MODERATION);

    @ArchTest
    static final ArchRule identityKnowsNoOtherFeature = noClasses().that().resideInAPackage("de.naduda.features.identity..")
            .should().dependOnClassesThat().resideInAnyPackage("de.naduda.features.challenge..", MODERATION, STICKERS);

    @ArchTest
    static final ArchRule nothingButIdentityKnowsIdentity = noClasses().that().resideOutsideOfPackage("de.naduda.features.identity..")
            .should().dependOnClassesThat().resideInAPackage("de.naduda.features.identity..");

    @ArchTest
    static final ArchRule infrastructureAndSharedKnowNoFeature = noClasses()
            .that().resideInAnyPackage("de.naduda.infrastructure..", "de.naduda.shared..")
            .should().dependOnClassesThat().resideInAPackage("de.naduda.features..");

    @ArchTest
    static final ArchRule sharedStandsAlone = noClasses().that().resideInAPackage("de.naduda.shared..")
            .should().dependOnClassesThat().resideInAPackage("de.naduda.infrastructure..");

    // ---------- the layers inside a feature ----------

    @ArchTest
    static final ArchRule controllersTalkToServicesNotToRepositories = noClasses().that().resideInAPackage("..controller..")
            .should().dependOnClassesThat().resideInAPackage("..repository..");

    @ArchTest
    static final ArchRule nothingDependsOnControllers = noClasses().that().resideOutsideOfPackage("..controller..")
            .should().dependOnClassesThat().resideInAPackage("..controller..");

    @ArchTest
    static final ArchRule modelsKnowOnlyModels = noClasses().that().resideInAPackage("de.naduda.features..model..")
            .should().dependOnClassesThat().resideInAnyPackage("..controller..", "..dto..", "..repository..", "..service..");

    @ArchTest
    static final ArchRule repositoriesKnowOnlyModels = noClasses().that().resideInAPackage("..repository..")
            .should().dependOnClassesThat().resideInAnyPackage("..controller..", "..dto..", "..service..");

    @ArchTest
    static final ArchRule requestsAndResponsesKnowNoServices = noClasses().that().resideInAPackage("..dto..")
            .should().dependOnClassesThat().resideInAnyPackage("..controller..", "..repository..", "..service..");

    // ---------- every kind of class has its folder ----------

    @ArchTest
    static final ArchRule controllersLiveInControllerFolders = classes()
            .that().areAnnotatedWith(RestController.class).and().resideInAPackage("de.naduda.features..")
            .should().resideInAPackage("..controller").andShould().haveSimpleNameEndingWith("Controller");

    @ArchTest
    static final ArchRule entitiesLiveInModelFolders = classes().that().areAnnotatedWith(Entity.class)
            .should().resideInAPackage("..model");

    @ArchTest
    static final ArchRule repositoriesLiveInRepositoryFolders = classes().that().areAssignableTo(Repository.class)
            .should().resideInAPackage("..repository").andShould().haveSimpleNameEndingWith("Repository");

    @ArchTest
    static final ArchRule servicesLiveInServiceFolders = classes().that().areAnnotatedWith(Service.class)
            .should().resideInAPackage("..service").andShould().haveSimpleNameEndingWith("Service");

    @ArchTest
    static final ArchRule oneClassPerFile = classes().that().areNotAnonymousClasses().should().beTopLevelClasses();

    // ---------- habits ----------

    @ArchTest
    static final ArchRule dependenciesComeThroughTheConstructor = noFields().should().beAnnotatedWith(Autowired.class);

    @ArchTest
    static final ArchRule theDesksControllersAreMarked = classes()
            .that().haveSimpleNameEndingWith("AdminController").should().beAnnotatedWith(DeskApi.class);
}
