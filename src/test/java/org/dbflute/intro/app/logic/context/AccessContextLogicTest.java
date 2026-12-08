/*
 * Copyright 2014-2026 the original author or authors.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND,
 * either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */
package org.dbflute.intro.app.logic.context;

import java.util.Collections;

import org.dbflute.hook.AccessContext;
import org.dbflute.intro.unit.UnitIntroTestCase;
import org.lastaflute.db.dbflute.accesscontext.AccessContextResource;

/**
 * IN A WORLD... where every common column needs an access user... <br>
 * ONE LOGIC... has been waiting for its big break... <br>
 * This December, AccessContextLogic finally steps onto the red carpet. LIGHTS! CAMERA! ACTION!!! <br>
 * <br>
 * 共通カラムに記録するアクセスユーザーが必要とされる世界で、<br>
 * 長らくテストのなかった AccessContextLogic に、本クラスでテストを追加します。<br>
 * アクセスユーザーの文字列の組み立てと、200 文字を超えた場合の切り詰めを確認します。
 *
 * @author cabos (2026/12/04 Friday at Los Angeles)
 */
public class AccessContextLogicTest extends UnitIntroTestCase {

    @Override
    protected boolean isSuppressTestClient() {
        return true;
    }

    /**
     * アクセスユーザーが "_:-1,{appType},{moduleName}" の形式で組み立てられることを確認する。<br>
     * Intro には認証がないため、ユーザー部分は常に "_:-1" となる。
     */
    public void test_create_accessUser_basic() {
        // ## Arrange ##
        AccessContextLogic logic = new AccessContextLogic();
        inject(logic);
        AccessContextResource resource = new AccessContextResource("WalkOfFameAction", null, null);

        // ## Act ##
        AccessContext context = logic.create(resource, () -> "HOLLYWOOD");

        // ## Assert ##
        String accessUser = context.getAccessUserProvider().provideUser();
        log("accessUser: {}", accessUser);
        String expected = "_:-1,HOLLYWOOD,WalkOfFameAction";
        assertEquals(expected, accessUser);
    }

    /**
     * アクセスユーザーがちょうど 200 文字の場合は、切り詰められずにそのまま返ることを確認する。
     */
    public void test_create_accessUser_justColumnSize() {
        // ## Arrange ##
        AccessContextLogic logic = new AccessContextLogic();
        inject(logic);
        String moduleName = String.join("", Collections.nCopies(12, "SunsetBoulevard"));
        AccessContextResource resource = new AccessContextResource(moduleName, null, null);

        // ## Act ##
        AccessContext context = logic.create(resource, () -> "HOLLYWOOD_SIGN");

        // ## Assert ##
        String accessUser = context.getAccessUserProvider().provideUser();
        String expected = "_:-1,HOLLYWOOD_SIGN," // 200 文字ちょうどの文字列
                + "SunsetBoulevardSunsetBoulevardSunsetBoulevard"
                + "SunsetBoulevardSunsetBoulevardSunsetBoulevard"
                + "SunsetBoulevardSunsetBoulevardSunsetBoulevard"
                + "SunsetBoulevardSunsetBoulevardSunsetBoulevard";
        assertEquals(200, accessUser.length());
        assertEquals(expected, accessUser);
    }

    /**
     * アクセスユーザーが 200 文字を超える場合は、先頭 200 文字に切り詰められることを確認する。
     */
    public void test_create_accessUser_overColumnSize() {
        // ## Arrange ##
        AccessContextLogic logic = new AccessContextLogic();
        inject(logic);
        String moduleName = String.join("", Collections.nCopies(10, "405FreewayTrafficJam"));
        AccessContextResource resource = new AccessContextResource(moduleName, null, null);

        // ## Act ##
        AccessContext context = logic.create(resource, () -> "HOLLYWOOD");

        // ## Assert ##
        String accessUser = context.getAccessUserProvider().provideUser();
        log("accessUser: {}", accessUser);
        String expected = "_:-1,HOLLYWOOD," // 先頭 200 文字に切り詰められた文字列
                + "405FreewayTrafficJam405FreewayTrafficJam405FreewayTrafficJam"
                + "405FreewayTrafficJam405FreewayTrafficJam405FreewayTrafficJam"
                + "405FreewayTrafficJam405FreewayTrafficJam405FreewayTrafficJam"
                + "405Fr";
        assertEquals(200, accessUser.length());
        assertEquals(expected, accessUser);
    }
}
